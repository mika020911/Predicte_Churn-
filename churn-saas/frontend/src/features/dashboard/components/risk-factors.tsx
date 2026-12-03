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
    <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
      <div>
        <p className="font-semibold text-blue-900">Facteurs de risque</p>
        <h2 className="mt-1 text-xl font-bold text-black">
          Les plus fréquents
        </h2>
        {!block.loading && !block.error && customers.length > 0 && (
          <p className="mt-2 text-sm text-black">
            Sur les {customers.length} clients au score le plus élevé.
          </p>
        )}
      </div>

      {block.loading ? (
        <div className="mt-5 space-y-4">
          {[0, 1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-10 w-full animate-pulse rounded-lg bg-blue-50"
            />
          ))}
        </div>
      ) : block.error ? (
        <p className="mt-4 text-sm font-medium text-red-700">{block.error}</p>
      ) : customers.length === 0 ? (
        <p className="mt-5 rounded-xl bg-blue-50 p-5 text-sm font-medium text-black">
          Aucun client à risque élevé pour le moment : les facteurs fréquents
          apparaîtront dès que des clients seront classés en risque élevé.
        </p>
      ) : factors.length === 0 ? (
        <p className="mt-5 rounded-xl bg-blue-50 p-5 text-sm font-medium text-black">
          Aucun facteur détaillé disponible pour ces clients.
        </p>
      ) : (
        <ul className="mt-5 space-y-4">
          {factors.map((factor, index) => (
            <li key={factor.feature}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-semibold text-black">{factor.label}</span>
                <span className="text-black">
                  {factor.count} client{factor.count > 1 ? "s" : ""} ·{" "}
                  {factor.share} %
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-blue-50">
                <div
                  className={`h-full rounded-full bg-blue-900 ${styles.barFill}`}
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
