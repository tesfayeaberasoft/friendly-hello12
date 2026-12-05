import { describe, expect, it } from "vitest";
import { buildMockHistoricalData } from "@/features/historical-data/data/mockHistoricalData";
import { filterDataset, filterEducation, historicalAccess, scopeDataset, yearLabel } from "@/features/historical-data/rules/historicalRules";
import { getHistoricalData } from "@/features/historical-data/services/historicalDataService";
import type { Role } from "@/types/models";

const raw = buildMockHistoricalData("school-baja", "baja");
const context = (role: Role) => ({ tenantId: "school-baja", schoolSlug: "baja", role });

describe("historical data access", () => {
  it.each(["manager", "school_manager", "secretary"] as Role[])("%s receives every category", (role) => {
    expect(historicalAccess(role)).toEqual({ categories: ["students", "education", "leadership", "departments"], departments: null });
  });

  it("membership and education heads receive only their specified student/class access", () => {
    expect(historicalAccess("membership_head").categories).toEqual(["students", "leadership", "departments"]);
    expect(historicalAccess("education_head").categories).toEqual(["students", "education", "leadership", "departments"]);
    expect(historicalAccess("finance_head").categories).toEqual(["leadership", "departments"]);
  });

  it.each(["student", "teacher", "department_member", undefined] as const)("denies %s", (role) => {
    expect(historicalAccess(role).categories).toEqual([]);
  });

  it("keeps department-head records inside their own department", () => {
    const scoped = scopeDataset(raw, context("mezmur_head"));
    expect(scoped.leadership.length).toBeGreaterThan(0);
    expect(scoped.leadership.every((row) => row.department === "mezmur")).toBe(true);
    expect(scoped.departments.every((row) => row.department === "mezmur")).toBe(true);
    expect(scoped.students).toEqual([]);
    expect(scoped.trends).toEqual([]);
  });

  it("returns no records or cross-school aggregate counts for a mismatched tenant", () => {
    const scoped = scopeDataset(raw, { tenantId: "school-other", schoolSlug: "other", role: "manager" });
    expect(scoped.academicYears).toEqual([]);
    expect(scoped.students).toEqual([]);
    expect(scoped.leadership).toEqual([]);
    expect(scoped.departments).toEqual([]);
    expect(scoped.counts).toEqual({ financialReports: 0, archivedDocuments: 0 });
  });

  it("serves demonstration records only to the designated demo school", () => {
    expect(getHistoricalData(context("manager")).students.length).toBeGreaterThan(0);
    expect(getHistoricalData({ tenantId: "school-other", schoolSlug: "other", role: "manager" })).toEqual({
      academicYears: [], students: [], education: [], leadership: [], departments: [], trends: [], counts: { financialReports: 0, archivedDocuments: 0 },
    });
  });
});

describe("historical periods and filters", () => {
  it("uses actual calendar conversion for academic-year labels", () => {
    expect(yearLabel(2018, "ethiopian")).toBe("2018 ዓ.ም");
    expect(yearLabel(2018, "gregorian")).toBe("2025/26 እ.ኤ.አ");
  });

  it("keeps education records whose academic year overlaps a custom date range", () => {
    const rows = filterEducation(raw.education, { calendar: "gregorian", from: "2024-01-01", to: "2024-01-31" });
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((row) => row.academicYear === 2016)).toBe(true);
    expect(filterEducation(raw.education, { calendar: "gregorian", from: "2035-01-01", to: "2035-01-31" })).toEqual([]);
  });

  it("applies one academic year consistently across dashboard records and trends", () => {
    const filtered = filterDataset(scopeDataset(raw, context("manager")), { calendar: "ethiopian", academicYear: 2014 });
    expect(filtered.academicYears.map((row) => row.year)).toEqual([2014]);
    expect(filtered.trends.map((row) => row.academicYear)).toEqual([2014]);
    expect(filtered.education.every((row) => row.academicYear === 2014)).toBe(true);
    expect(filtered.departments.every((row) => row.academicYear === 2014)).toBe(true);
    expect(filtered.students.every((row) => row.enrollments.some((entry) => entry.academicYear === 2014))).toBe(true);
  });
});
