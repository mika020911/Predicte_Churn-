"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/features/auth/context/auth-context";
import { exportCustomers, getCustomers } from "../api/customers-api";
import { formatScore, zoneBadgeClass, zoneLabel } from "../risk";
import type { CustomerListResponse, RiskZone } from "../types";

type ZoneFilter = RiskZone | "all";

const PAGE_SIZE = 20;

const ZONES: Array<{ value: ZoneFilter; label: string }> = [
  { value: "all", label: "Tous" },
  { value: "low", label: "Faible" },
  { value: "medium", label: "Moyen" },
  { value: "high", label: "Élevé" },
];

export function CustomerList() {
  const { token, loading: authLoading } = useAuth();

  const [data, setData] = useState<CustomerListResponse | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [zone, setZone] = useState<ZoneFilter>("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<"csv" | "xlsx" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Attend 300 ms après la saisie avant de déclencher la recherche.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadCustomers = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError(null);

    try {
      const result = await getCustomers(token, {
        search,
        zone: zone === "all" ? undefined : zone,
        page,
        page_size: PAGE_SIZE,
      });

      setData(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Une erreur est survenue.",
      );
    } finally {
      setLoading(false);
    }
  }, [token, search, zone, page]);

  useEffect(() => {
    if (!authLoading && token) {
      void loadCustomers();
    } else if (!authLoading && !token) {
      setLoading(false);
      setError("Connectez-vous pour consulter les clients.");
    }
  }, [authLoading, token, loadCustomers]);

  function selectZone(nextZone: ZoneFilter) {
    setZone(nextZone);
    setPage(1);
  }

  async function handleExport(format: "csv" | "xlsx") {
    if (!token) return;
    setExporting(format);
    setError(null);
    setNotice(null);
    try {
      const result = await exportCustomers(
        token,
        {
          search,
          zone: zone === "all" ? undefined : zone,
        },
        format,
      );
      if (result.truncated) {
        setNotice(
          "Export limité à 50 000 lignes : affine les filtres pour obtenir la suite.",
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "L’export a échoué.",
      );
    } finally {
      setExporting(null);
    }
  }

  const totalPages = data?.total_pages ?? 0;

  return (
    <section className="mx-auto max-w-6xl space-y-6 p-6 text-ink">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-display text-ink sm:text-[2.5rem] sm:leading-[1.1]">Clients</h1>
          <p className="mt-1 text-ink-soft">
            Recherche et suivi du risque de départ.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void handleExport("csv")}
            disabled={!token || exporting !== null}
            className="rounded-full border border-line-strong px-4 py-2 text-sm font-semibold text-brand-900 hover:bg-cream disabled:opacity-50 transition-colors"
          >
            {exporting === "csv" ? "Export…" : "Exporter CSV"}
          </button>
          <button
            type="button"
            onClick={() => void handleExport("xlsx")}
            disabled={!token || exporting !== null}
            className="rounded-full bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800 disabled:opacity-50 transition-colors"
          >
            {exporting === "xlsx" ? "Export…" : "Exporter Excel"}
          </button>
        </div>
      </header>

      <label className="block">
        <span className="sr-only">Rechercher un client</span>
        <input
          type="search"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Rechercher par nom ou identifiant…"
          className="w-full rounded-xl border border-line-strong bg-white px-4 py-3 text-ink placeholder:text-ink transition-[border-color,box-shadow] hover:border-ink/30 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/15"
        />
      </label>

      <nav
        aria-label="Filtrer par zone de risque"
        className="flex flex-wrap gap-2"
      >
        {ZONES.map((item) => {
          const count =
            item.value === "all"
              ? data?.zone_counts
                ? Object.values(data.zone_counts).reduce(
                    (sum, value) => sum + value,
                    0,
                  )
                : 0
              : data?.zone_counts[item.value] ?? 0;

          const selected = zone === item.value;

          return (
            <button
              key={item.value}
              type="button"
              onClick={() => selectZone(item.value)}
              aria-pressed={selected}
              className={`rounded-full border px-4 py-2 text-sm font-medium ${
                selected
                  ? "border-brand-700 bg-brand-700 text-white"
                  : "border-line-strong bg-white text-ink hover:bg-slate-50"
              }`}
            >
              {item.label} ({count})
            </button>
          );
        })}
      </nav>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-950"
        >
          {notice}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-line">
            <thead className="bg-slate-50">
              <tr className="text-left text-sm text-ink">
                <th className="whitespace-nowrap px-5 py-3 font-semibold">Client</th>
                <th className="whitespace-nowrap px-5 py-3 font-semibold">Identifiant</th>
                <th className="whitespace-nowrap px-5 py-3 font-semibold">Score</th>
                <th className="whitespace-nowrap px-5 py-3 font-semibold">Zone</th>
                <th className="whitespace-nowrap px-5 py-3 font-semibold">Observation</th>
                <th className="whitespace-nowrap px-5 py-3 font-semibold">Fiche</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-line">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-ink"
                  >
                    Chargement des clients…
                  </td>
                </tr>
              ) : data?.items.length ? (
                data.items.map((customer) => (
                  <tr key={customer.customer_id} className="text-ink">
                    <td className="whitespace-nowrap px-5 py-4">
                      <Link
                        href={`/dashboard/customers/${customer.customer_id}`}
                        className="font-medium text-ink underline underline-offset-4 hover:text-brand-900"
                      >
                        {customer.name || customer.external_id}
                      </Link>

                      <div className="text-sm text-ink">
                        {customer.email || ""}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-ink">
                      {customer.external_id}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink">
                      {formatScore(customer.score)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${zoneBadgeClass(
                          customer.risk_level,
                        )}`}
                      >
                        {zoneLabel(customer.risk_level)}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm text-ink">
                      {customer.snapshot_date}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <Link
                        href={`/dashboard/customers/${customer.customer_id}`}
                        className="font-semibold text-brand-800 underline underline-offset-4 hover:text-brand-950"
                      >
                        Voir la fiche
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-ink">
                    Aucun client à afficher.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <footer className="flex items-center justify-between gap-4 border-t border-line px-5 py-4">
          <p className="text-sm text-ink-soft">
            {data ? `${data.total} client(s)` : ""}
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={loading || page <= 1}
              className="rounded-md border border-line-strong px-3 py-2 text-sm text-ink disabled:cursor-not-allowed disabled:opacity-50"
            >
              Précédent
            </button>

            <span className="min-w-24 text-center text-sm text-ink">
              Page {data?.page ?? page} / {totalPages}
            </span>

            <button
              type="button"
              onClick={() =>
                setPage((current) => Math.min(totalPages, current + 1))
              }
              disabled={loading || page >= totalPages || totalPages === 0}
              className="rounded-md border border-line-strong px-3 py-2 text-sm text-ink disabled:cursor-not-allowed disabled:opacity-50"
            >
              Suivant
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
}
