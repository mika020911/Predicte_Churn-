import Link from "next/link";
import type { CustomerAction } from "@/features/retention/types";
import {
  ACTION_TYPE_LABELS,
  formatActionDate,
  isActionOverdue,
} from "@/features/retention/labels";
import type { DashboardBlock } from "../types";
import { buildUpcomingActions } from "../utils";

interface UpcomingActionsProps {
  todo: DashboardBlock<CustomerAction[]>;
  overdue: DashboardBlock<CustomerAction[]>;
}

export function UpcomingActions({ todo, overdue }: UpcomingActionsProps) {
  const actions = buildUpcomingActions(todo.data ?? [], overdue.data ?? []);
  const error =
    todo.error && overdue.error
      ? `${todo.error} ${overdue.error}`
      : null;

  return (
    <section className="rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">Rétention</p>
          <h2 className="mt-1 text-xl font-semibold text-ink">
            Prochaines actions
          </h2>
        </div>
        <Link
          href="/dashboard/actions"
          className="text-sm font-semibold text-brand-700 underline-offset-4 hover:underline"
        >
          Voir toutes les actions
        </Link>
      </div>

      {todo.loading || overdue.loading ? (
        <div className="mt-5 space-y-3">
          {[0, 1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-14 w-full animate-pulse rounded-xl bg-cream-deep"
            />
          ))}
        </div>
      ) : error ? (
        <p className="mt-4 text-sm font-medium text-red-700">{error}</p>
      ) : actions.length === 0 ? (
        <p className="mt-5 rounded-xl border border-dashed border-line-strong bg-cream p-5 text-sm text-ink-soft">
          Aucune action à faire ou en retard pour le moment.
        </p>
      ) : (
        <ul className="mt-5 divide-y divide-line">
          {actions.map((action) => {
            const late = isActionOverdue(action);

            return (
              <li key={action.id}>
                <Link
                  href="/dashboard/actions"
                  className="flex flex-col gap-2 py-4 transition hover:bg-cream sm:flex-row sm:items-center sm:justify-between sm:px-3"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">
                      {ACTION_TYPE_LABELS[action.action_type]}
                    </p>
                    <p className="mt-1 text-sm text-ink-soft">
                      Échéance : {formatActionDate(action.due_date)}
                    </p>
                  </div>
                  {late && (
                    <span className="w-fit rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-800">
                      En retard
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
