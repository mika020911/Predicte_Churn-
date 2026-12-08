import type { CustomerListResponse } from "@/features/customers/types";
import type { DashboardBlock } from "../types";
import { buildRiskFactors } from "../utils";
import styles from "../dashboard.module.css";

interface RiskFactorsProps {
  block: DashboardBlock<CustomerListResponse>;
}

const DELAY_STEP = 80;

export function RiskFactors({ block }: RiskFactorsProps) {
  const customers = block.data?.items ?? [];
  const factors = buildRiskFactors(customers);

  return (
    <section className="rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">Facteurs de risque</p>
        <h2 className="mt-1 text-xl font-semibold text-ink">
          Les plus fréquents
        </h2>
        {!block.loading && !block.error && customers.length > 0 && (
          <p className="mt-2 text-sm text-ink-soft">
            Sur les {customers.length} clients au score le plus élevé.
          </p>
        )}
      </div>

      {block.loading ? (
        <div className="mt-5 space-y-4">
          {[0, 1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-10 w-full animate-pulse rounded-lg bg-cream-deep"
            />
          ))}
        </div>
      ) : block.error ? (
        <p className="mt-4 text-sm font-medium text-red-700">{block.error}</p>
      ) : customers.length === 0 ? (
        <p className="mt-5 rounded-xl border border-dashed border-line-strong bg-cream p-5 text-sm text-ink-soft">
          Aucun client à risque élevé pour le moment : les facteurs fréquents
          apparaîtront dès que des clients seront classés en risque élevé.
        </p>
      ) : factors.length === 0 ? (
        <p className="mt-5 rounded-xl border border-dashed border-line-strong bg-cream p-5 text-sm text-ink-soft">
          Aucun facteur détaillé disponible pour ces clients.
        </p>
      ) : (
        <ul className="mt-5 space-y-4">
          {factors.map((factor, index) => (
            <li key={factor.feature}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-semibold text-ink">{factor.label}</span>
                <span className="text-ink">
                  {factor.count} client{factor.count > 1 ? "s" : ""} ·{" "}
                  {factor.share} %
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-brand-50">
                <div
                  className={`h-full rounded-full bg-brand-700 ${styles.barFill}`}
                  style={{
                    width: `${factor.share}%`,
                    animationDelay: `${index * DELAY_STEP}ms`,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
