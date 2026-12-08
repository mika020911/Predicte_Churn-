"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/features/auth/context/auth-context";
import { getCustomerHistory } from "../api/customers-api";
import { formatScore, zoneBadgeClass, zoneLabel } from "../risk";
import type { CustomerHistoryItem } from "../types";

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("fr-FR", {
    dateStyle: "medium",
  });
}

export function formatDelta(delta: number | null): string {
  if (delta === null) return "—";
  const points = Math.round(delta * 100);
  if (points === 0) return "0 point";
  return `${points > 0 ? "+" : ""}${points} point${Math.abs(points) > 1 ? "s" : ""}`;
}

const CHART_WIDTH = 640;
const CHART_HEIGHT = 180;
const PADDING = 28;

export function ScoreCurve({ items }: { items: CustomerHistoryItem[] }) {
  const innerWidth = CHART_WIDTH - PADDING * 2;
  const innerHeight = CHART_HEIGHT - PADDING * 2;

  const points = items.map((item, index) => {
    const ratio = items.length === 1 ? 0.5 : index / (items.length - 1);
    return {
      x: PADDING + ratio * innerWidth,
      y: PADDING + (1 - item.score) * innerHeight,
      item,
    };
  });

  return (
    <svg
      viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
      role="img"
      aria-label="Évolution du score de risque dans le temps"
      className="h-auto w-full"
    >
      {[0, 0.5, 1].map((value) => {
        const y = PADDING + (1 - value) * innerHeight;
        return (
          <g key={value}>
            <line
              x1={PADDING}
              x2={CHART_WIDTH - PADDING}
              y1={y}
              y2={y}
              className="stroke-brand-100"
              strokeWidth={1}
            />
            <text x={4} y={y + 4} fontSize={10} className="fill-brand-900">
              {Math.round(value * 100)} %
            </text>
          </g>
        );
      })}

      {points.length > 1 && (
        <polyline
          points={points.map((point) => `${point.x},${point.y}`).join(" ")}
          fill="none"
          className="stroke-brand-700"
          strokeWidth={2.5}
        />
      )}

      {points.map((point) => (
        <circle
          key={point.item.prediction_id}
          cx={point.x}
          cy={point.y}
          r={4}
          className="fill-brand-700"
        >
          <title>
            {formatDate(point.item.snapshot_date)} : {formatScore(point.item.score)}
          </title>
        </circle>
      ))}
    </svg>
  );
}

/** Charge l’historique des prédictions d’un client (de la plus ancienne à la plus récente). */
export function useCustomerHistory(customerId: number) {
  const { token } = useAuth();

  const [items, setItems] = useState<CustomerHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    getCustomerHistory(token, customerId)
      .then((history) => {
        if (!cancelled) setItems(history.items);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Impossible de charger l’historique.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, customerId]);

  return { items, loading, error };
}

/** Tableau détaillé de l’historique des scores. */
export function HistoryTable({ items }: { items: CustomerHistoryItem[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-ink-soft">Aucune prédiction enregistrée.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-line">
      <table className="min-w-full divide-y divide-line text-left text-sm">
        <thead className="bg-cream text-ink-soft">
          <tr>
            <th className="whitespace-nowrap px-4 py-3 font-semibold">Observation</th>
            <th className="whitespace-nowrap px-4 py-3 font-semibold">Score</th>
            <th className="whitespace-nowrap px-4 py-3 font-semibold">Zone</th>
            <th className="whitespace-nowrap px-4 py-3 font-semibold">Écart</th>
            <th className="whitespace-nowrap px-4 py-3 font-semibold">Modèle</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line text-ink">
          {[...items].reverse().map((item) => (
            <tr key={item.prediction_id}>
              <td className="whitespace-nowrap px-4 py-3">{formatDate(item.snapshot_date)}</td>
              <td className="whitespace-nowrap px-4 py-3 font-semibold">{formatScore(item.score)}</td>
              <td className="whitespace-nowrap px-4 py-3">
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${zoneBadgeClass(
                    item.risk_level,
                  )}`}
                >
                  {zoneLabel(item.risk_level)}
                </span>
              </td>
              <td className="whitespace-nowrap px-4 py-3">{formatDelta(item.delta)}</td>
              <td className="whitespace-nowrap px-4 py-3 text-ink-soft">{item.model_version || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
