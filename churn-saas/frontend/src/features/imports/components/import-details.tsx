"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/features/auth/context/auth-context";
import { exportImportReport, getImportDetails } from "../api/imports-api";
import type { ImportBatch } from "../types";
import { importStatusLabel } from "../status";

export function ImportDetails() {
  const params = useParams<{ id: string }>();
  const { token } = useAuth();

  const [batch, setBatch] = useState<ImportBatch | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadDetails() {
      const importId = Number(params.id);

      if (!token) {
        setError("Connectez-vous pour consulter ce rapport.");
        setLoading(false);
        return;
      }

      if (!Number.isInteger(importId) || importId < 1) {
        setError("Identifiant d’import invalide.");
        setLoading(false);
        return;
      }

      try {
        const result = await getImportDetails(token, importId);
        if (!cancelled) setBatch(result);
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

    void loadDetails();

    return () => {
      cancelled = true;
    };
  }, [token, params.id]);

  if (loading) {
    return <div className="text-ink">Chargement du rapport…</div>;
  }

  if (error) {
    return (
      <div className="space-y-4 text-ink">
        <p role="alert" className="text-red-900">{error}</p>
        <Link
          href="/dashboard/imports/history"
          className="text-brand-800 underline"
        >
          Retour à l’historique
        </Link>
      </div>
    );
  }

  if (!batch) return null;

  async function handleExport() {
    if (!token || !batch) return;
    setExporting(true);
    setError(null);
    try {
      await exportImportReport(token, batch.id, "csv");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "L’export a échoué.",
      );
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 text-ink">
      <Link
        href="/dashboard/imports/history"
        className="text-brand-800 underline"
      >
        ← Retour à l’historique
      </Link>

      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-display text-ink sm:text-[2.5rem] sm:leading-[1.1]">Rapport d’import</h1>
          <p className="mt-2 text-ink-soft">
            Fichier : {batch.filename} — statut : {importStatusLabel(batch.status)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleExport()}
          disabled={!token || exporting}
          className="h-fit rounded-full border border-line-strong px-4 py-2 text-sm font-semibold text-brand-900 hover:bg-cream disabled:opacity-50 transition-colors"
        >
          {exporting ? "Export…" : "Exporter les anomalies (CSV)"}
        </button>
      </header>

      {batch.error_message && (
        <p className="rounded-md border border-amber-300 bg-amber-50 p-4 text-amber-950">
          {batch.error_message}
        </p>
      )}

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-line-strong p-4">
          <p className="text-ink-soft">Lignes lues</p>
          <p className="text-2xl font-bold text-ink">{batch.total_rows}</p>
        </div>
        <div className="rounded-lg border border-line-strong p-4">
          <p className="text-ink-soft">Importées</p>
          <p className="text-2xl font-bold text-emerald-800">
            {batch.imported_rows}
          </p>
        </div>
        <div className="rounded-lg border border-line-strong p-4">
          <p className="text-ink-soft">En erreur</p>
          <p className="text-2xl font-bold text-red-800">{batch.error_rows}</p>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold text-ink">
          Anomalies ({batch.anomaly_report?.length ?? 0})
        </h2>

        {!batch.anomaly_report?.length ? (
          <p className="text-ink-soft">Aucune anomalie signalée.</p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-line-strong">
            <table className="min-w-full text-left">
              <thead className="bg-slate-50">
                <tr className="text-ink">
                  <th className="px-4 py-3">Ligne</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Détail</th>
                </tr>
              </thead>
              <tbody>
                {batch.anomaly_report.map((anomaly, index) => (
                  <tr
                    key={`${anomaly.row_number}-${index}`}
                    className="border-t border-line text-ink"
                  >
                    <td className="px-4 py-3">{anomaly.row_number}</td>
                    <td className="px-4 py-3">
                      {anomaly.external_id ?? "—"}
                    </td>
                    <td className="px-4 py-3">{anomaly.error_type}</td>
                    <td className="px-4 py-3">{anomaly.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}