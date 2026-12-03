import type { CustomerListResponse } from "@/features/customers/types";
import type { CustomerAction } from "@/features/retention/types";
import type { ImportBatchSummary } from "@/features/imports/types";

/** État indépendant d'un bloc du tableau de bord. */
export interface DashboardBlock<T> {
  data: T | null;
  error: string | null;
  loading: boolean;
}

export interface DashboardData {
  summary: DashboardBlock<CustomerListResponse>;
  topRisk: DashboardBlock<CustomerListResponse>;
  highRisk: DashboardBlock<CustomerListResponse>;
  overdueActions: DashboardBlock<CustomerAction[]>;
  todoActions: DashboardBlock<CustomerAction[]>;
  imports: DashboardBlock<ImportBatchSummary[]>;
}

export interface RiskFactor {
  feature: string;
  label: string;
  count: number;
  share: number;
}
