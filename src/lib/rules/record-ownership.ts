import type { DbData } from '@/stores/db';

export interface RecordScope { tenantId: string; slug: string | null; }

/** Both ownership spellings must agree; a slug never overrides a foreign ID. */
export function recordBelongsTo(record: unknown, scope: RecordScope): boolean {
  if (!record || typeof record !== 'object') return false;
  const row = record as Record<string, unknown>;
  return (row['tenantId'] === scope.tenantId || row['tenant_id'] === scope.tenantId)
    && (row['tenantId'] === undefined || row['tenantId'] === scope.tenantId)
    && (row['tenant_id'] === undefined || row['tenant_id'] === scope.tenantId)
    && (row['schoolSlug'] === undefined || row['schoolSlug'] === scope.slug);
}

/** Read-only selectors reject unowned rows, including all report source and lookup arrays. */
export function ownedDbData<T extends Partial<DbData>>(data: T, scope: RecordScope): T {
  return mapRecordLists(data, row => recordBelongsTo(row, scope) ? row : null);
}

/** Adopt legacy unowned rows only at a known school's storage/write boundary, never at query time. */
export function scopeDbData<T extends Partial<DbData>>(data: T, scope: RecordScope): T {
  return mapRecordLists(data, row => {
    if ((row['tenantId'] !== undefined && row['tenantId'] !== scope.tenantId)
      || (row['tenant_id'] !== undefined && row['tenant_id'] !== scope.tenantId)
      || (row['schoolSlug'] !== undefined && row['schoolSlug'] !== scope.slug)) return null;
    return { ...row, tenantId: scope.tenantId, tenant_id: scope.tenantId,
      ...(scope.slug ? { schoolSlug: scope.slug } : {}) };
  });
}

function mapRecordLists<T extends Partial<DbData>>(data: T, map: (row: Record<string, unknown>) => Record<string, unknown> | null): T {
  const out = { ...data };
  for (const [key, value] of Object.entries(data)) {
    if (!Array.isArray(value)) continue;
    (out as Record<string, unknown>)[key] = value.flatMap((row: unknown) => {
      if (!row || typeof row !== 'object') return [];
      const mapped = map(row as Record<string, unknown>);
      return mapped ? [mapped] : [];
    });
  }
  return out;
}