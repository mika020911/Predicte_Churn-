"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/features/auth/context/auth-context";
import { canWrite } from "@/features/auth/permissions";
import { RetentionPanel } from "@/features/retention/components/retention-panel";
import { getCustomer } from "../api/customers-api";
import {
  featureLabel,
  formatScore,
  zoneBadgeClass,
  zoneLabel,
} from "../risk";
import type { CustomerDetail as CustomerDetailData } from "../types";
import { ScoreSimulator } from "./score-simulator";
import { CustomerHistory } from "./customer-history";

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("fr-FR", {
    dateStyle: "long",
  });
}

function formatMetric(key: string, value: number): string {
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
  const { token, user } = useAuth();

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
      <div className="text-ink">Chargement de la fiche client…</div>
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
          className="text-brand-800 underline"
        >
          Retour à la liste des clients
        </Link>
      </div>
    );
  }

  if (!customer) return null;

  const shapEntries = Object.entries(customer.shap_values).sort(
    (a, b) => Math.abs(b[1]) - Math.abs(a[1]),
  );
  const maxImpact = Math.max(
    ...shapEntries.map(([, impact]) => Math.abs(impact)),
    0.0001,
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6 text-ink">
      <Link
        href="/dashboard/customers"
        className="inline-block text-brand-800 underline underline-offset-4 hover:text-brand-950"
      >
        ← Retour à la liste des clients
      </Link>

      <header className="flex flex-col gap-4 rounded-card border border-line bg-white p-6 shadow-card sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-900">
            Fiche client
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-display text-ink sm:text-[2.5rem] sm:leading-[1.1]">
            {customer.name || customer.external_id}
          </h1>
          <p className="mt-1 text-ink-soft">
            Identifiant : {customer.external_id}
          </p>
          <div className="mt-3 space-y-1 text-sm text-ink">
            <p>Email : {customer.email || "—"}</p>
            <p>Téléphone : {customer.phone_number || "—"}</p>
          </div>
        </div>

        <span
          className={`inline-flex h-fit rounded-full px-4 py-2 text-sm font-bold ${zoneBadgeClass(
            customer.risk_level,
          )}`}
        >
          Risque {zoneLabel(customer.risk_level).toLowerCase()}
        </span>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <article className="rounded-card border border-line bg-white p-5 shadow-card">
          <p className="font-semibold text-ink">Score de risque</p>
          <p className="mt-2 text-3xl font-bold text-ink">
            {formatScore(customer.score)}
          </p>
        </article>
        <article className="rounded-card border border-line bg-white p-5 shadow-card">
          <p className="font-semibold text-ink">Zone</p>
          <p className="mt-2 text-3xl font-bold text-ink">
            {zoneLabel(customer.risk_level)}
          </p>
        </article>
        <article className="rounded-card border border-line bg-white p-5 shadow-card">
          <p className="font-semibold text-ink">Observation</p>
          <p className="mt-2 text-lg font-bold text-ink">
            {formatDate(customer.snapshot_date)}
          </p>
          <p className="mt-1 text-sm text-ink-soft">
            Modèle : {customer.model_version || "—"}
          </p>
        </article>
      </section>

      <RetentionPanel
        customerId={customer.customer_id}
        retentionStatus={customer.retention_status}
        ownerUserId={customer.owner_user_id}
        suggestedActions={customer.suggested_actions}
      />

      <section className="rounded-card border border-line bg-white p-6 shadow-card">
        <h2 className="text-xl font-semibold text-ink">
          Principales raisons du risque
        </h2>
        {customer.top_reasons.length > 0 ? (
          <ul className="mt-4 space-y-3">
            {customer.top_reasons.map((reason, index) => (
              <li
                key={`${reason.feature}-${index}`}
                className="rounded-xl bg-brand-50 px-4 py-3"
              >
                <p className="font-medium text-ink">{reason.message}</p>
                <p className="mt-1 text-xs text-ink">
                  {featureLabel(reason.feature)} · contribution{" "}
                  {reason.impact > 0 ? "+" : ""}
                  {reason.impact.toFixed(2)}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-ink-soft">
            Aucune raison détaillée disponible pour ce client.
          </p>
        )}
      </section>

      <section className="rounded-card border border-line bg-white p-6 shadow-card">
        <h2 className="text-xl font-semibold text-ink">
          Données de l’observation
        </h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {OBSERVATION_KEYS.map((key) => (
            <div
              key={key}
              className="rounded-xl border border-line px-4 py-3"
            >
              <dt className="text-sm text-ink">{featureLabel(key)}</dt>
              <dd className="mt-1 text-lg font-semibold text-ink">
                {formatMetric(key, customer.observation[key])}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <CustomerHistory customerId={customer.customer_id} />

      {canWrite(user?.role) && (
        <ScoreSimulator
          customerId={customer.customer_id}
          observation={customer.observation}
        />
      )}

      <section className="rounded-card border border-line bg-white p-6 shadow-card">
        <h2 className="text-xl font-semibold text-ink">
          Contribution de chaque variable
        </h2>
        <p className="mt-1 text-sm text-ink-soft">
          Une contribution positive augmente le risque, une contribution
          négative le diminue.
        </p>

        {shapEntries.length > 0 ? (
          <ul className="mt-4 space-y-3">
            {shapEntries.map(([feature, impact]) => {
              const width = Math.round(
                (Math.abs(impact) / maxImpact) * 100,
              );
              const positive = impact >= 0;

              return (
                <li key={feature}>
                  <div className="flex items-center justify-between gap-3 text-sm text-ink">
                    <span className="font-medium">
                      {featureLabel(feature)}
                    </span>
                    <span className="font-semibold">
                      {impact > 0 ? "+" : ""}
                      {impact.toFixed(3)}
                    </span>
                  </div>
                  <div
                    className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100"
                    role="img"
                    aria-label={`${featureLabel(feature)} : contribution ${impact.toFixed(3)}`}
                  >
                    <div
                      className={`h-full rounded-full ${
                        positive ? "bg-red-500" : "bg-emerald-600"
                      }`}
                      style={{ width: `${width}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 text-ink-soft">
            Aucune valeur SHAP enregistrée pour cette prédiction.
          </p>
        )}
      </section>
    </div>
  );
}
