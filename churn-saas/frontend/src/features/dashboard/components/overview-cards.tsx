import type { CustomerListResponse } from "@/features/customers/types";
import type { CustomerAction } from "@/features/retention/types";
import type { DashboardBlock } from "../types";
import styles from "../dashboard.module.css";

interface OverviewCardsProps {
  summary: DashboardBlock<CustomerListResponse>;
  overdue: DashboardBlock<CustomerAction[]>;
  todo: DashboardBlock<CustomerAction[]>;
}

const DELAY_STEP = 80;

export function OverviewCards({ summary, overdue, todo }: OverviewCardsProps) {
  const total = summary.data?.total ?? 0;
  const high = summary.data?.zone_counts.high ?? 0;
  const highPercent = total > 0 ? Math.round((high / total) * 100) : 0;

  const cards: Array<{
    label: string;
    value: number;
    detail: string;
    dot: string;
    block: DashboardBlock<unknown>;
  }> = [
    {
      label: "Clients évalués",
      value: total,
      detail: "Avec une prédiction active",
      dot: "bg-blue-100",
      block: summary,
    },
    {
      label: "Risque élevé",
      value: high,
      detail:
        total > 0 ? `${highPercent} % des clients` : "Aucun client évalué",
      dot: "bg-red-100",
      block: summary,
    },
    {
      label: "Actions en retard",
      value: overdue.data?.length ?? 0,
      detail: "Échéances dépassées",
      dot: "bg-violet-100",
      block: overdue,
    },
    {
      label: "Actions à faire",
      value: todo.data?.length ?? 0,
      detail: "Statut « à faire »",
      dot: "bg-blue-200",
      block: todo,
    },
  ];

  return (
    <section aria-label="Indicateurs principaux">
      <div className="mb-4">
        <p className="font-semibold text-blue-900">Vue d’ensemble</p>
        <h2 className="mt-1 text-2xl font-bold text-black">
          Activité de votre organisation
        </h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card, index) => (
          <article
            key={card.label}
            className={`rounded-2xl border border-blue-100 bg-white p-5 shadow-sm ${styles.card}`}
            style={{ animationDelay: `${index * DELAY_STEP}ms` }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold text-black">{card.label}</p>
                <p className="mt-2 text-sm text-black">{card.detail}</p>
              </div>
              <span
                aria-hidden="true"
                className={`h-3 w-3 shrink-0 rounded-full ${card.dot}`}
              />
            </div>

            {card.block.loading ? (
              <div className="mt-6 h-10 w-24 animate-pulse rounded-lg bg-blue-50" />
            ) : (
              <p className="mt-6 text-4xl font-bold text-black">
                {card.block.error ? "—" : card.value}
              </p>
            )}

            {card.block.error && !card.block.loading && (
              <p className="mt-2 text-sm font-medium text-red-700">
                {card.block.error}
              </p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
