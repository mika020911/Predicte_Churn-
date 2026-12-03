import { getCustomers } from "@/features/customers/api/customers-api";
import { listActions } from "@/features/retention/api/retention-api";
import { getImportHistory } from "@/features/imports/api/imports-api";
import type { DashboardBlock, DashboardData } from "../types";

async function load<T>(
  promise: Promise<T>,
  fallback: string,
): Promise<DashboardBlock<T>> {
  try {
    return { data: await promise, error: null, loading: false };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : fallback,
      loading: false,
    };
  }
}

function pending<T>(): DashboardBlock<T> {
  return { data: null, error: null, loading: true };
}

export function pendingDashboard(): DashboardData {
  return {
    summary: pending(),
    topRisk: pending(),
    highRisk: pending(),
    overdueActions: pending(),
    todoActions: pending(),
    imports: pending(),
  };
}

export function failedDashboard(message: string): DashboardData {
  const failed = <T,>(): DashboardBlock<T> => ({
    data: null,
    error: message,
    loading: false,
  });

  return {
    summary: failed(),
    topRisk: failed(),
    highRisk: failed(),
    overdueActions: failed(),
    todoActions: failed(),
    imports: failed(),
  };
}

/** Charge tous les blocs en parallèle, chacun avec son propre état d'erreur. */
export function getDashboardData(token: string): Promise<DashboardData> {
  return Promise.all([
    load(
      getCustomers(token, { page: 1, page_size: 1 }),
      "Impossible de charger les indicateurs.",
    ),
    load(
      getCustomers(token, { page: 1, page_size: 5 }),
      "Impossible de charger les clients les plus à risque.",
    ),
    load(
      getCustomers(token, { zone: "high", page: 1, page_size: 100 }),
      "Impossible de charger les facteurs de risque.",
    ),
    load(
      listActions(token, { overdue: true }),
      "Impossible de charger les actions en retard.",
    ),
    load(
      listActions(token, { status: "todo" }),
      "Impossible de charger les actions à faire.",
    ),
    load(
      getImportHistory(token),
      "Impossible de charger les imports récents.",
    ),
  ]).then(
    ([
      summary,
      topRisk,
      highRisk,
      overdueActions,
      todoActions,
      imports,
    ]) => ({
      summary,
      topRisk,
      highRisk,
      overdueActions,
      todoActions,
      imports,
    }),
  );
}
