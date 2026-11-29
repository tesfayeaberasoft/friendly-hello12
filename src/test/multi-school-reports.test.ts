import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/services/api';
import { useAuth } from '@/stores/auth';
import { seedData, tenantSeedData, migrateDbData, useDb } from '@/stores/db';
import { usePlatform } from '@/stores/platform';
import { migrateTenantState, useTenant, BAJA_SCHOOL } from '@/stores/tenant';
import { emptyRecord } from '@/lib/rules/phase3';
import { seedPhase3 } from '@/lib/rules/phase3-seed';
import { scopeDbData, recordBelongsTo } from '@/lib/rules/record-ownership';
import { inTenant } from '@/lib/rules/login';
import { tenantDbKey } from '@/lib/rules/tenant-data';
import { REPORT_KINDS, buildReport, defaultReportFilter, type ReportFilter, type ReportDepartment, type ReportKind } from '@/lib/rules/reports';
import type { School } from '@/types/tenant';
import type { User } from '@/types/models';

const departments = ['communication', 'arts', 'mezmur', 'secretary'] as const;
const kinds = { communication: 'message', arts: 'program', mezmur: 'song', secretary: 'document' } as const;
const filter = (department: ReportDepartment, kind: ReportKind): ReportFilter => ({
  department, kind, period: 'annual', year: 2026, segment: 1, classId: '', levelId: '', status: '', calendar: 'gregorian',
});
const report = (school: School, user: User, department: typeof departments[number]) =>
  buildReport(useDb.getState(), user, { tenantId: school.id, slug: school.slug }, filter(department, kinds[department]), '2026-11-29');

function register(slug: string) {
  const school = useTenant.getState().registerSchool({ slug, schoolName: slug, location: 'አዲስ አበባ', phone: '', email: '', status: 'active' });
  const manager = usePlatform.getState().assignManager(school.id, { fullName: `${slug} ሰብሳቢ`, username: `${slug}.manager`, phone: '' });
  return { school, manager };
}
async function signIn(workspace: ReturnType<typeof register>) {
  const password = workspace.manager.password;
  if (!password) throw new Error('Missing assigned password');
  const result = await api.auth.login({ schoolSlug: workspace.school.slug, username: workspace.manager.username, password });
  if (!result.ok) throw new Error(result.error);
  useAuth.getState().setSession(result.data.user.id, result.data.token, workspace.school.slug);
  return result.data.user;
}

beforeEach(() => {
  localStorage.clear();
  useAuth.getState().clear();
  usePlatform.setState({ adminToken: null, managers: [] });
  useTenant.setState({ schools: migrateTenantState({}, 0).schools, activeSlug: null });
  useDb.getState().activateTenant(null);
});

describe('Two newly registered schools and Chairperson report isolation', () => {
  it('starts every real school without operational or report samples and stamps exact registered ownership', () => {
    for (const slug of ['report-school-a', 'report-school-b']) {
      const { school } = register(slug);
      const data = tenantSeedData(school);
      expect(data.phase3Records).toEqual([]);
      expect(data.teachers).toEqual([]);
      expect(data.lessonSchedules).toEqual([]);
      expect(data.teacherAttendance).toEqual([]);
      expect(data.students).toEqual([]);
      for (const value of Object.values(data)) if (Array.isArray(value)) {
        for (const row of value) expect(recordBelongsTo(row, { tenantId: school.id, slug: school.slug })).toBe(true);
      }
    }
  });

  it('logs in both Chairpersons, saves distinct department records, and keeps reports isolated through switching/reload', async () => {
    const a = register('report-school-a'), b = register('report-school-b');
    expect(a.school.id).not.toBe(b.school.id);
    const users = new Map<string, User>();
    for (const workspace of [a, b]) {
      const user = await signIn(workspace);
      users.set(workspace.school.id, user);
      expect(useDb.getState().tenantId).toBe(workspace.school.id);
      expect(useDb.getState().phase3Records).toEqual([]);
      for (const department of departments) {
        expect(report(workspace.school, user, department)?.rows).toEqual([]);
        const record = { ...emptyRecord(kinds[department], workspace.school.id, `${workspace.school.id}-${department}`, user),
          title: `${workspace.school.slug}/${department}`, body: `${workspace.school.slug}/${department}/body`, date: '2026-11-15', location: 'አዳራሽ' };
        const saved = await api.phase3.save({ record }, record.id);
        expect(saved.ok).toBe(true);
      }
      expect(useDb.getState().phase3Records).toHaveLength(4);
    }
    for (const workspace of [a, b, a]) {
      const user = await signIn(workspace);
      await useDb.persist.rehydrate();
      for (const department of departments) {
        for (const period of ['monthly', 'quarterly', 'semiannual', 'annual'] as const) {
          const selected = { ...filter(department, kinds[department]), period, segment: { monthly: 11, quarterly: 4, semiannual: 2, annual: 1 }[period] };
          const result = buildReport(useDb.getState(), user, { tenantId: workspace.school.id, slug: workspace.school.slug }, selected, '2026-11-29');
          expect(result?.rows.map(row => row[0])).toEqual([`${workspace.school.slug}/${department}`]);
        }
      }
      const foreign = users.get(workspace.school.id === a.school.id ? b.school.id : a.school.id);
      if (!foreign) throw new Error('Missing foreign Chairperson');
      expect(report(workspace.school, foreign, 'communication')).toBeNull();
    }
  });

  it('never merges missing saved lists from the previously active school', () => {
    const a = register('partial-school-a'), b = register('partial-school-b');
    useDb.getState().activateTenant(a.school);
    useDb.getState().pushNotification({ title: 'Only A', body: '', kind: 'info' });
    useDb.setState({ phase3Records: [{ ...emptyRecord('message', a.school.id, 'a-only'), title: 'Only A', body: 'A' }] });
    localStorage.setItem(tenantDbKey(b.school.slug), JSON.stringify({ version: 10, state: { settings: { ...useDb.getState().settings, schoolName: b.school.schoolName } } }));
    useDb.getState().activateTenant(b.school);
    expect(useDb.getState().notifications).toEqual([]);
    expect(useDb.getState().phase3Records).toEqual([]);
    expect(useDb.getState().teachers).toEqual([]);
    useDb.getState().activateTenant(a.school);
    expect(useDb.getState().phase3Records.map(row => row.id)).toEqual(['a-only']);
    expect(useDb.getState().notifications.map(row => row.title)).toEqual(['Only A']);
  });
});

describe('Strict row ownership, source dates and legacy preservation', () => {
  it('rejects foreign and unscoped rows from every report category, not just Phase 3', () => {
    const scope = { tenantId: BAJA_SCHOOL.id, slug: BAJA_SCHOOL.slug };
    const unowned = seedData();
    for (const value of Object.values(unowned)) if (Array.isArray(value)) {
      for (const record of value) {
        const row = record as Record<string, unknown>;
        delete row['tenantId']; delete row['tenant_id']; delete row['schoolSlug'];
      }
    }
    const db = { ...unowned, tenantId: scope.tenantId, tenantSlug: scope.slug };
    const user = { ...unowned.users[0], id: 'chairperson', role: 'school_manager', active: true, tenantId: scope.tenantId } as User;
    for (const [department, categories] of Object.entries(REPORT_KINDS)) {
      for (const kind of categories) {
        expect(buildReport(db, user, scope, filter(department as ReportDepartment, kind), '2026-11-29')?.rows).toEqual([]);
      }
    }
  });

  it('filters foreign ownership out of rows, joins and default date selection without adopting it', () => {
    const a = register('poison-school-a'), b = register('poison-school-b');
    const db = { ...tenantSeedData(a.school), tenantId: a.school.id, tenantSlug: a.school.slug };
    const user: User = { id: 'chair', username: 'chair', fullName: 'ሰብሳቢ', role: 'school_manager', active: true, email: '', phone: '', failedLogins: 0, createdAt: '2026-01-01', tenantId: a.school.id };
    for (const department of departments) {
      const kind = kinds[department];
      db.phase3Records = [
        { ...emptyRecord(kind, a.school.id, 'own'), title: 'Own', date: '2026-11-15' },
        { ...emptyRecord(kind, b.school.id, 'foreign'), title: 'Foreign', date: '2099-11-15' },
      ];
      expect(buildReport(db, user, { tenantId: a.school.id, slug: a.school.slug }, filter(department, kind), '2026-11-29')?.rows.map(row => row[0])).toEqual(['Own']);
      expect(defaultReportFilter(db, department, kind, '2030-01-01').year).toBe(2026);
    }
    expect(scopeDbData({ phase3Records: db.phase3Records }, { tenantId: a.school.id, slug: a.school.slug }).phase3Records.map(row => row.id)).toEqual(['own']);
    expect(inTenant({ tenantId: b.school.id, schoolSlug: a.school.slug }, a.school)).toBe(false);
    expect(inTenant({}, a.school)).toBe(false);
  });

  it('upgrades real schools without new samples and preserves edited or finalized legacy records exactly', () => {
    const { school } = register('upgrade-school');
    const data = tenantSeedData(school);
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-29T12:00:00Z'));
    delete (data as Partial<typeof data>).phase3Records;
    seedPhase3(data, school.id);
    vi.useRealTimers();
    const edited = data.phase3Records.find(row => row.kind === 'program');
    if (!edited) throw new Error('Missing program fixture');
    edited.title = 'A real edited program';
    const settled = data.phase3Records.filter(row => ['published', 'approved', 'completed'].includes(row.status));
    const before = JSON.parse(JSON.stringify([...settled, edited])) as typeof settled;
    const migrated = migrateDbData(data, 9, school.slug);
    expect(migrated.phase3Records.some(row => row.kind === 'practice')).toBe(false);
    for (const original of before) {
      const kept = migrated.phase3Records.find(row => row.id === original.id);
      expect(kept).toMatchObject(original);
    }
    const old = tenantSeedData(school);
    delete (old as Partial<typeof old>).phase3Records;
    expect(migrateDbData(old, 5, school.slug).phase3Records).toEqual([]);
    expect(migrateDbData(old, 5, school.slug).teachers).toEqual([]);
  });
});