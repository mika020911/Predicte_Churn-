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
      dot: "bg-brand-600",
      block: summary,
    },
    {
      label: "Risque élevé",
      value: high,
      detail:
        total > 0 ? `${highPercent} % des clients` : "Aucun client évalué",
      dot: "bg-red-500",
      block: summary,
    },
    {
      label: "Actions en retard",
      value: overdue.data?.length ?? 0,
      detail: "Échéances dépassées",
      dot: "bg-amber-500",
      block: overdue,
    },
    {
      label: "Actions à faire",
      value: todo.data?.length ?? 0,
      detail: "Statut « à faire »",
      dot: "bg-ink-soft",
      block: todo,
    },
  ];

  return (
    <section aria-label="Indicateurs principaux">
      <div className="mb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">Vue d’ensemble</p>
        <h2 className="mt-1 text-2xl font-semibold text-ink">
          Activité de votre organisation
        </h2>
      </div>

      <div className="grid gap-px overflow-hidden rounded-card border border-line bg-line shadow-card grid-cols-2 xl:grid-cols-4">
        {cards.map((card, index) => (
          <article
            key={card.label}
            className={`relative bg-white p-4 sm:p-6 ${styles.card}`}
            style={{ animationDelay: `${index * DELAY_STEP}ms` }}
          >
            <p className="flex items-center gap-2 text-sm font-medium text-ink-soft">
              <span
                aria-hidden="true"
                className={`h-2 w-2 shrink-0 rounded-full ${card.dot}`}
              />
              {card.label}
            </p>

            {card.block.loading ? (
              <div className="mt-4 h-11 w-24 animate-pulse rounded-lg bg-cream-deep" />
            ) : (
              <p className="mt-4 font-display text-4xl sm:text-[2.75rem] font-semibold leading-none tracking-display text-ink">
                {card.block.error ? "—" : card.value}
              </p>
            )}

            <p className="mt-3 text-sm text-ink-soft">{card.detail}</p>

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
