import Link from "next/link";
import type { CustomerListResponse } from "@/features/customers/types";
import {
  featureLabel,
  formatScore,
  zoneBadgeClass,
  zoneLabel,
} from "@/features/customers/risk";
import type { DashboardBlock } from "../types";
import { customerInitials } from "../utils";

interface TopRiskCustomersProps {
  block: DashboardBlock<CustomerListResponse>;
}

export function TopRiskCustomers({ block }: TopRiskCustomersProps) {
  const customers = block.data?.items ?? [];

  return (
    <section className="rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">Clients à surveiller</p>
          <h2 className="mt-1 text-xl font-semibold text-ink">
            Les plus à risque
          </h2>
        </div>
        <Link
          href="/dashboard/customers"
          className="text-sm font-semibold text-brand-700 underline-offset-4 hover:underline"
        >
          Voir tous les clients
        </Link>
      </div>

      {block.loading ? (
        <div className="mt-5 space-y-3">
          {[0, 1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-16 w-full animate-pulse rounded-xl bg-cream-deep"
            />
          ))}
        </div>
      ) : block.error ? (
        <p className="mt-4 text-sm font-medium text-red-700">{block.error}</p>
      ) : customers.length === 0 ? (
        <p className="mt-5 rounded-xl border border-dashed border-line-strong bg-cream p-5 text-sm text-ink-soft">
          Aucun client évalué : importez des données pour voir les clients les
          plus à risque.
        </p>
      ) : (
        <ul className="mt-5 divide-y divide-line">
          {customers.map((customer) => {
            const firstReason = customer.top_reasons?.[0];

            return (
              <li key={customer.customer_id}>
                <Link
                  href={`/dashboard/customers/${customer.customer_id}`}
                  className="flex flex-col gap-3 py-4 transition hover:bg-cream sm:flex-row sm:items-center sm:justify-between sm:px-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-900"
                    >
                      {customerInitials(customer)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">
                        {customer.name ?? customer.external_id}
                      </p>
                      <p className="mt-1 truncate text-sm text-ink">
                        {firstReason
                          ? featureLabel(firstReason.feature)
                          : "Aucun facteur détaillé"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <span className="font-bold text-ink">
                      {formatScore(customer.score)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${zoneBadgeClass(customer.risk_level)}`}
                    >
                      {zoneLabel(customer.risk_level)}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
