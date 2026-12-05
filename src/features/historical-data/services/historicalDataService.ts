/**
 * Historical data source. Today it serves tenant-stamped demonstration data for designated
 * demo schools only; the Laravel `/api/v1/history` adapter replaces `loadRaw` later.
 */
import { isDemoTenant } from "@/lib/rules/tenant-data";
import { buildMockHistoricalData } from "../data/mockHistoricalData";
import { scopeDataset } from "../rules/historicalRules";
import type { HistoricalContext, HistoricalDataset } from "../types/historicalData";

export const EMPTY_HISTORY: HistoricalDataset = {
  academicYears: [], students: [], education: [], leadership: [], departments: [], trends: [],
  counts: { financialReports: 0, archivedDocuments: 0 },
};

const cache = new Map<string, HistoricalDataset>();

function loadRaw(ctx: HistoricalContext): HistoricalDataset {
  if (!isDemoTenant(ctx.schoolSlug)) return EMPTY_HISTORY;
  const key = `${ctx.tenantId}:${ctx.schoolSlug}`;
  let data = cache.get(key);
  if (!data) { data = buildMockHistoricalData(ctx.tenantId, ctx.schoolSlug); cache.set(key, data); }
  return data;
}

export function getHistoricalData(ctx: HistoricalContext): HistoricalDataset {
  return scopeDataset(loadRaw(ctx), ctx);
}
