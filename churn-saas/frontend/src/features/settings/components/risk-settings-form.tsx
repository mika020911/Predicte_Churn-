"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/features/auth/context/auth-context";
import { canManageSettings } from "@/features/auth/permissions";
import { getRiskSettings, updateRiskSettings } from "../api/risk-settings-api";

function formatDate(value: string | null): string {
  if (!value) return "jamais";
  return new Date(value).toLocaleString("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function toPercent(value: string): number {
  return Math.round(Number(value));
}

export function RiskSettingsForm() {
  const { token, user, loading: authLoading } = useAuth();
  const canEdit = canManageSettings(user?.role);

  const [thresholdMedium, setThresholdMedium] = useState("");
  const [thresholdHigh, setThresholdHigh] = useState("");
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;

    if (!token) {
      setError("Connectez-vous pour consulter les paramètres.");
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadSettings() {
      setLoading(true);
      setError(null);

      try {
        const settings = await getRiskSettings(token as string);
        if (cancelled) return;

        setThresholdMedium(String(Math.round(settings.threshold_medium * 100)));
        setThresholdHigh(String(Math.round(settings.threshold_high * 100)));
        setUpdatedAt(settings.updated_at);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Impossible de charger les seuils de risque.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadSettings();

    return () => {
      cancelled = true;
    };
  }, [token, authLoading]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!canEdit) {
      setError("Seul un administrateur peut modifier les seuils de risque.");
      return;
    }

    if (!token) {
      setError("Connectez-vous pour modifier les paramètres.");
      return;
    }

    const medium = toPercent(thresholdMedium);
    const high = toPercent(thresholdHigh);

    if (!Number.isFinite(medium) || !Number.isFinite(high)) {
      setError("Les seuils doivent être des nombres.");
      return;
    }

    if (medium <= 0 || medium >= 100 || high <= 0 || high >= 100) {
      setError("Chaque seuil doit être strictement compris entre 0 % et 100 %.");
      return;
    }

    if (medium >= high) {
      setError("Le seuil moyen doit être strictement inférieur au seuil haut.");
      return;
    }

    setSaving(true);

    try {
      const settings = await updateRiskSettings(token, {
        threshold_medium: medium / 100,
        threshold_high: high / 100,
      });

      setThresholdMedium(String(Math.round(settings.threshold_medium * 100)));
      setThresholdHigh(String(Math.round(settings.threshold_high * 100)));
      setUpdatedAt(settings.updated_at);
      setSuccess(
        "Seuils enregistrés. Les prédictions existantes ont été reclassées.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible d’enregistrer les seuils de risque.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="text-ink">Chargement des paramètres…</div>
    );
  }

  const medium = toPercent(thresholdMedium);
  const high = toPercent(thresholdHigh);
  const mediumValid = Number.isFinite(medium) && medium > 0 && medium < 100;
  const highValid = Number.isFinite(high) && high > 0 && high < 100;

  return (
    <div className="mx-auto max-w-4xl space-y-6 text-ink">
      <header>
        <h1 className="font-display text-3xl font-semibold tracking-display text-ink sm:text-[2.5rem] sm:leading-[1.1]">Paramètres</h1>
        <p className="mt-2 text-ink-soft">
          Ajustez les seuils qui définissent les zones de risque de votre
          organisation. Chaque score est comparé à ces seuils.
        </p>
      </header>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-900"
        >
          {error}
        </p>
      )}

      {success && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-900"
        >
          {success}
        </p>
      )}

      {!canEdit && (
        <p className="rounded-xl border border-line-strong bg-brand-50 p-4 text-brand-900">
          Lecture seule : seul un administrateur peut modifier ces seuils.
        </p>
      )}

      <section className="rounded-card border border-line bg-white p-6 shadow-card">
        <h2 className="text-xl font-semibold text-ink">Zones de risque</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Aperçu avec les valeurs actuellement saisies.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <article className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="font-semibold text-emerald-900">Faible</p>
            <p className="mt-1 text-sm text-emerald-900">
              score &lt; {mediumValid ? `${medium} %` : "seuil moyen"}
            </p>
          </article>
          <article className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="font-semibold text-amber-900">Moyen</p>
            <p className="mt-1 text-sm text-amber-900">
              {mediumValid ? `${medium} %` : "seuil moyen"} ≤ score &lt;{" "}
              {highValid ? `${high} %` : "seuil haut"}
            </p>
          </article>
          <article className="rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="font-semibold text-red-900">Élevé</p>
            <p className="mt-1 text-sm text-red-900">
              score ≥ {highValid ? `${high} %` : "seuil haut"}
            </p>
          </article>
        </div>
      </section>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-card border border-line bg-white p-6 shadow-card"
      >
        <div>
          <h2 className="text-xl font-semibold text-ink">
            Modifier les seuils
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            Valeurs en pourcentage. Le seuil moyen doit rester inférieur au
            seuil haut.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-ink">
              Seuil moyen (%)
            </span>
            <input
              type="number"
              required
              min={1}
              max={99}
              step={1}
              value={thresholdMedium}
              disabled={!canEdit || saving}
              onChange={(event) => {
                setThresholdMedium(event.target.value);
                setSuccess(null);
              }}
              className="w-full rounded-xl border border-line-strong bg-white px-4 py-3 text-ink transition hover:border-ink/30 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/15"
            />
            <span className="mt-1 block text-xs text-ink">
              À partir de ce score, le client passe en zone moyenne.
            </span>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-ink">
              Seuil haut (%)
            </span>
            <input
              type="number"
              required
              min={1}
              max={99}
              step={1}
              value={thresholdHigh}
              disabled={!canEdit || saving}
              onChange={(event) => {
                setThresholdHigh(event.target.value);
                setSuccess(null);
              }}
              className="w-full rounded-xl border border-line-strong bg-white px-4 py-3 text-ink transition hover:border-ink/30 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/15"
            />
            <span className="mt-1 block text-xs text-ink">
              À partir de ce score, le client passe en zone élevée.
            </span>
          </label>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-soft">
            Dernière modification : {formatDate(updatedAt)}
          </p>

          {canEdit && (
            <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                setThresholdMedium("40");
                setThresholdHigh("70");
                setSuccess(null);
                setError(null);
              }}
              disabled={saving}
              className="rounded-full border border-line-strong px-5 py-3 font-semibold text-ink transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50"
            >
              Valeurs par défaut
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-brand-700 px-5 py-3 font-semibold text-white transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Enregistrement…" : "Enregistrer"}
            </button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
