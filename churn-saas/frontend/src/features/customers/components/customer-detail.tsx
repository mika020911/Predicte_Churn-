"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/features/auth/context/auth-context";
import { canWrite } from "@/features/auth/permissions";
import { useCustomerRetention } from "@/features/retention/hooks/use-customer-retention";
import {
  ActionJournal,
  NewActionDialog,
  RetentionFollowUp,
  SuggestedActions,
} from "@/features/retention/components/retention-panel";
import { Badge, Button, ButtonLink, Card, Disclosure, Eyebrow, Skeleton } from "@/shared/ui";
import { getCustomer } from "../api/customers-api";
import { featureLabel, formatScore, zoneLabel, zoneTone } from "../risk";
import type { CustomerDetail as CustomerDetailData } from "../types";
import {
  HistoryTable,
  ScoreCurve,
  formatDelta,
  useCustomerHistory,
} from "./customer-history";

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("fr-FR", {
    dateStyle: "long",
  });
}

export function formatMetric(key: string, value: number): string {
  switch (key) {
    case "tenure_months":
      return `${value} mois`;
    case "contract_type":
      return value === 1 ? "Annuel" : "Mensuel";
    case "mrr_change_pct":
      return `${value > 0 ? "+" : ""}${value.toFixed(1)} %`;
    case "recency_days":
      return `il y a ${value} jour${value > 1 ? "s" : ""}`;
    case "frequency_trend_30d":
    case "engagement_breadth":
      return `${Math.round(value * 100)} %`;
    case "plan_tier_rank":
      if (value < 0.34) return "Entrée de gamme";
      if (value < 0.67) return "Gamme intermédiaire";
      return "Haut de gamme";
    default:
      return String(value);
  }
}

type MetricKey =
  | "tenure_months"
  | "contract_type"
  | "mrr_change_pct"
  | "support_tickets_30d"
  | "recency_days"
  | "frequency_trend_30d"
  | "engagement_breadth"
  | "payment_failures_90d"
  | "plan_tier_rank";

const OBSERVATION_KEYS: MetricKey[] = [
  "tenure_months",
  "contract_type",
  "mrr_change_pct",
  "support_tickets_30d",
  "recency_days",
  "frequency_trend_30d",
  "engagement_breadth",
  "payment_failures_90d",
  "plan_tier_rank",
];

export function CustomerDetail() {
  const params = useParams<{ id: string }>();
  const { token } = useAuth();

  const [customer, setCustomer] = useState<CustomerDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadCustomer() {
      const customerId = Number(params.id);

      if (!token) {
        setError("Connectez-vous pour consulter cette fiche client.");
        setLoading(false);
        return;
      }

      if (!Number.isInteger(customerId) || customerId < 1) {
        setError("Identifiant de client invalide.");
        setLoading(false);
        return;
      }

      try {
        const result = await getCustomer(token, customerId);
        if (!cancelled) setCustomer(result);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Une erreur est survenue.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadCustomer();

    return () => {
      cancelled = true;
    };
  }, [token, params.id]);

  if (loading) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-40 w-full rounded-card" />
        <Skeleton className="h-56 w-full rounded-card" />
        <span className="sr-only">Chargement de la fiche client…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4 text-ink">
        <p role="alert" className="text-red-900">
          {error}
        </p>
        <Link
          href="/dashboard/customers"
          className="text-sm font-semibold text-brand-700 underline-offset-4 hover:underline"
        >
          Retour à la liste des clients
        </Link>
      </div>
    );
  }

  if (!customer) return null;

  return <CustomerDetailView customer={customer} />;
}

function CustomerDetailView({ customer }: { customer: CustomerDetailData }) {
  const { user } = useAuth();
  const writable = canWrite(user?.role);
  const [actionOpen, setActionOpen] = useState(false);

  const retention = useCustomerRetention({
    customerId: customer.customer_id,
    retentionStatus: customer.retention_status,
    ownerUserId: customer.owner_user_id,
  });
  const history = useCustomerHistory(customer.customer_id);
  const lastDelta =
    history.items.length > 1 ? history.items[history.items.length - 1].delta : null;

  const shapEntries = Object.entries(customer.shap_values).sort(
    (a, b) => Math.abs(b[1]) - Math.abs(a[1]),
  );
  const maxImpact = Math.max(...shapEntries.map(([, impact]) => Math.abs(impact)), 0.0001);

  const reasons = customer.top_reasons.slice(0, 3);
  const maxReason = Math.max(...reasons.map((reason) => Math.abs(reason.impact)), 0.0001);
  const observation = customer.observation as unknown as Record<string, number>;

  const contact = [customer.email, customer.phone_number].filter(Boolean).join(" · ");
  const openActions = retention.actions.filter((action) => action.status !== "done").length;

  return (
    <div className="mx-auto max-w-6xl space-y-6 text-ink">
      <Link
        href="/dashboard/customers"
        className="inline-flex items-center gap-1 text-sm font-semibold text-ink-soft transition-colors hover:text-ink"
      >
        <span aria-hidden="true">←</span> Clients
      </Link>

      {/* 1. Synthèse */}
      <Card as="header" className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-semibold tracking-display text-ink sm:text-[2.25rem] sm:leading-[1.1]">
              {customer.name || customer.external_id}
            </h1>
            <Badge tone={zoneTone(customer.risk_level)} dot>
              Risque {zoneLabel(customer.risk_level).toLowerCase()}
            </Badge>
          </div>
          <p className="mt-2 text-sm text-ink-soft">
            {customer.external_id}
            {contact ? ` · ${contact}` : ""}
          </p>
        </div>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center lg:shrink-0">
          <div className="flex items-end gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
                Score de risque
              </p>
              <p className="mt-1 font-display text-5xl font-semibold leading-none tracking-display text-ink">
                {formatScore(customer.score)}
              </p>
            </div>
            <div className="pb-1 text-sm">
              {lastDelta !== null ? (
                <p
                  className={`font-semibold ${
                    lastDelta > 0 ? "text-red-700" : lastDelta < 0 ? "text-emerald-700" : "text-ink-soft"
                  }`}
                >
                  {lastDelta > 0 ? "↑ " : lastDelta < 0 ? "↓ " : ""}
                  {formatDelta(lastDelta)}
                </p>
              ) : null}
              <p className="text-ink-soft">au {formatDate(customer.snapshot_date)}</p>
            </div>
          </div>

          {writable ? (
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setActionOpen(true)}>Ajouter une action</Button>
              <ButtonLink
                href={`/dashboard/simulator?customer=${customer.customer_id}`}
                variant="secondary"
              >
                Simuler un scénario
              </ButtonLink>
            </div>
          ) : null}
        </div>
      </Card>

      {/* 2. Pourquoi ce risque ? */}
      <Card className="p-0 sm:p-0" padded={false}>
        <div className="p-5 sm:p-7">
          <Eyebrow>Explication du score</Eyebrow>
          <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-ink">
            Pourquoi ce risque ?
          </h2>

          {reasons.length > 0 ? (
            <ol className="mt-5 grid gap-3 md:grid-cols-3">
              {reasons.map((reason, index) => {
                const increases = reason.impact > 0;
                const value = observation[reason.feature];
                return (
                  <li
                    key={`${reason.feature}-${index}`}
                    className="flex flex-col rounded-xl border border-line bg-cream/60 p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white font-display text-sm font-semibold text-ink ring-1 ring-line">
                        {index + 1}
                      </span>
                      <span
                        className={`text-xs font-semibold ${increases ? "text-red-700" : "text-emerald-700"}`}
                      >
                        {increases ? "↑ augmente le risque" : "↓ réduit le risque"}
                      </span>
                    </div>
                    <p className="mt-3 font-semibold text-ink">{featureLabel(reason.feature)}</p>
                    {typeof value === "number" ? (
                      <p className="text-sm text-ink-soft">{formatMetric(reason.feature, value)}</p>
                    ) : null}
                    <p className="mt-2 text-sm leading-6 text-ink">{reason.message}</p>
                    <span className="mt-auto block pt-4" aria-hidden="true">
                      <span className="block h-1.5 rounded-full bg-white ring-1 ring-line">
                        <span
                          className={`block h-full rounded-full ${increases ? "bg-red-500" : "bg-emerald-500"}`}
                          style={{ width: `${Math.round((Math.abs(reason.impact) / maxReason) * 100)}%` }}
                        />
                      </span>
                    </span>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="mt-4 text-sm text-ink-soft">
              Aucune raison détaillée disponible pour ce client.
            </p>
          )}
        </div>

        {shapEntries.length > 0 ? (
          <div className="border-t border-line">
            <Disclosure
              title={`Voir les ${shapEntries.length} variables du modèle`}
              meta="Une contribution positive augmente le risque, une négative le réduit."
            >
              <ul className="grid gap-x-8 gap-y-3 md:grid-cols-2">
                {shapEntries.map(([feature, impact]) => {
                  const width = Math.round((Math.abs(impact) / maxImpact) * 100);
                  const positive = impact >= 0;
                  return (
                    <li key={feature}>
                      <div className="flex items-center justify-between gap-3 text-sm text-ink">
                        <span className="font-medium">{featureLabel(feature)}</span>
                        <span className="font-semibold tabular-nums">
                          {impact > 0 ? "+" : ""}
                          {impact.toFixed(3)}
                        </span>
                      </div>
                      <div
                        className="mt-1 h-1.5 overflow-hidden rounded-full bg-cream-deep"
                        role="img"
                        aria-label={`${featureLabel(feature)} : contribution ${impact.toFixed(3)}`}
                      >
                        <div
                          className={`h-full rounded-full ${positive ? "bg-red-500" : "bg-emerald-500"}`}
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Disclosure>
          </div>
        ) : null}
      </Card>

      {/* 3. Agir + tendance */}
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <Eyebrow>Rétention</Eyebrow>
          <h2 className="mt-1 text-xl font-semibold text-ink">Actions recommandées</h2>
          <div className="mt-4">
            <SuggestedActions retention={retention} suggestions={customer.suggested_actions} />
          </div>
          <div className="mt-6 border-t border-line pt-5">
            <RetentionFollowUp retention={retention} />
          </div>
          {retention.error && !actionOpen ? (
            <p role="alert" className="mt-4 text-sm text-red-800">
              {retention.error}
            </p>
          ) : null}
        </Card>

        <Card>
          <Eyebrow>Tendance</Eyebrow>
          <h2 className="mt-1 text-xl font-semibold text-ink">Évolution du score</h2>
          <div className="mt-4">
            {history.loading ? (
              <Skeleton className="h-40 w-full" />
            ) : history.error ? (
              <p role="alert" className="text-sm text-red-800">
                {history.error}
              </p>
            ) : history.items.length === 0 ? (
              <p className="text-sm text-ink-soft">Aucune prédiction enregistrée.</p>
            ) : (
              <>
                <ScoreCurve items={history.items} />
                <p className="mt-2 text-xs text-ink-soft">
                  {history.items.length} observation{history.items.length > 1 ? "s" : ""}
                </p>
              </>
            )}
          </div>
        </Card>
      </div>

      {/* 4. Détails à la demande */}
      <Card padded={false} className="overflow-hidden">
        <Disclosure
          title="Journal des actions"
          meta={
            retention.loading
              ? undefined
              : `${retention.actions.length} action${retention.actions.length > 1 ? "s" : ""}${
                  openActions ? ` · ${openActions} en cours` : ""
                }`
          }
        >
          <ActionJournal retention={retention} />
        </Disclosure>
        <Disclosure title="Données de l’observation" meta={`au ${formatDate(customer.snapshot_date)}`}>
          <dl className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {OBSERVATION_KEYS.map((key) => (
              <div key={key} className="bg-white px-4 py-3">
                <dt className="text-xs text-ink-soft">{featureLabel(key)}</dt>
                <dd className="mt-0.5 font-semibold text-ink">
                  {formatMetric(key, customer.observation[key])}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-ink-soft">Modèle : {customer.model_version || "—"}</p>
        </Disclosure>
        <Disclosure
          title="Historique complet"
          meta={history.loading ? undefined : `${history.items.length} prédiction${history.items.length > 1 ? "s" : ""}`}
        >
          <HistoryTable items={history.items} />
        </Disclosure>
      </Card>

      {writable ? (
        <NewActionDialog
          retention={retention}
          open={actionOpen}
          onClose={() => {
            setActionOpen(false);
            retention.setError(null);
          }}
        />
      ) : null}
    </div>
  );
}
