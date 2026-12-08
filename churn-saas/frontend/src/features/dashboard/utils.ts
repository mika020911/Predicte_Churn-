import type { Customer, RiskZone } from "@/features/customers/types";
import { featureLabel, zoneLabel } from "@/features/customers/risk";
import type { CustomerAction } from "@/features/retention/types";
import { isActionOverdue } from "@/features/retention/labels";
import type { ImportBatchSummary } from "@/features/imports/types";
import type { RiskFactor } from "./types";

const ZONE_COLORS: Record<RiskZone, string> = {
  low: "#10b981",
  medium: "#f59e0b",
  high: "#ef4444",
};

export interface RiskSegment {
  zone: RiskZone;
  label: string;
  count: number;
  percent: number;
  color: string;
}

/** Initiales affichables à partir du nom, sinon de l'identifiant externe. */
export function customerInitials(
  customer: Pick<Customer, "name" | "external_id">,
): string {
  const source = customer.name?.trim() || customer.external_id?.trim() || "?";
  const parts = source.split(/\s+/).filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return source.slice(0, 2).toUpperCase();
}

export function buildRiskSegments(
  counts: Record<RiskZone, number>,
): RiskSegment[] {
  const total = counts.low + counts.medium + counts.high;

  return (["low", "medium", "high"] as RiskZone[]).map((zone) => ({
    zone,
    label: zoneLabel(zone),
    count: counts[zone],
    percent: total > 0 ? Math.round((counts[zone] / total) * 100) : 0,
    color: ZONE_COLORS[zone],
  }));
}

/**
 * Compte les clients concernés par chaque facteur (une fois par client)
 * et renvoie les 5 facteurs les plus fréquents.
 */
export function buildRiskFactors(customers: Customer[]): RiskFactor[] {
  const total = customers.length;
  if (total === 0) return [];

  const counts = new Map<string, number>();

  for (const customer of customers) {
    const seen = new Set<string>();
    for (const reason of customer.top_reasons ?? []) {
      if (seen.has(reason.feature)) continue;
      seen.add(reason.feature);
      counts.set(reason.feature, (counts.get(reason.feature) ?? 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .map(([feature, count]) => ({
      feature,
      label: featureLabel(feature),
      count,
      share: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "fr"))
    .slice(0, 5);
}

/** Fusionne les actions à faire et en retard, sans doublon, échéance la plus proche d'abord. */
export function buildUpcomingActions(
  todo: CustomerAction[],
  overdue: CustomerAction[],
): CustomerAction[] {
  const merged = new Map<number, CustomerAction>();

  for (const action of [...overdue, ...todo]) {
    if (action.status === "todo" || action.status === "in_progress") {
      merged.set(action.id, action);
    }
  }

  return Array.from(merged.values())
    .sort((a, b) => {
      const dateA = a.due_date ?? "9999-12-31";
      const dateB = b.due_date ?? "9999-12-31";
      if (dateA !== dateB) return dateA < dateB ? -1 : 1;
      return a.id - b.id;
    })
    .slice(0, 5);
}

export function successRate(item: ImportBatchSummary): number | null {
  if (item.total_rows <= 0) return null;
  return Math.round((item.imported_rows / item.total_rows) * 100);
}

export function latestImport(
  imports: ImportBatchSummary[],
): ImportBatchSummary | null {
  return imports.reduce<ImportBatchSummary | null>((latest, item) => {
    if (!latest) return item;
    return item.created_at > latest.created_at ? item : latest;
  }, null);
}

export function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("fr-FR", { dateStyle: "medium" });
}

export function formatDateTime(value: string): string {
  return new Date(value).toLocaleString("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export { isActionOverdue };
