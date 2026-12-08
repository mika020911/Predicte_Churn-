import { MockFrame } from "./sticky-story";

const actions = [
  { title: "Appel de suivi", owner: "Inès", due: "Aujourd’hui", status: "À faire", tone: "bg-amber-50 text-amber-800 ring-amber-200" },
  { title: "Proposer un contrat annuel", owner: "Malo", due: "Jeudi", status: "En cours", tone: "bg-brand-50 text-brand-800 ring-brand-200" },
  { title: "Relance paiement", owner: "Inès", due: "Lundi", status: "Terminée", tone: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
] as const;

/** Maquette du suivi des actions de rétention (page d’accueil). */
export function ActionsMock() {
  return (
    <MockFrame caption="Actions de rétention">
      <ol className="relative space-y-3 border-l border-line-strong pl-5">
        {actions.map((action) => (
          <li key={action.title} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[1.6rem] top-4 h-2.5 w-2.5 rounded-full border-2 border-white bg-brand-600 ring-1 ring-brand-200"
            />
            <div className="rounded-2xl border border-line bg-white px-4 py-3 shadow-card">
              <div className="flex items-center justify-between gap-3">
                <p className="truncate text-sm font-semibold text-ink">{action.title}</p>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[0.6875rem] font-semibold ring-1 ring-inset ${action.tone}`}>
                  {action.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-soft">
                {action.owner} · échéance {action.due.toLowerCase()}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </MockFrame>
  );
}
