import type { CSSProperties } from "react";
import type { CustomerListResponse } from "@/features/customers/types";
import type { DashboardBlock } from "../types";
import { buildRiskSegments } from "../utils";
import styles from "../dashboard.module.css";

interface RiskDistributionProps {
  block: DashboardBlock<CustomerListResponse>;
}

const RADIUS = 62;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function RiskDistribution({ block }: RiskDistributionProps) {
  const counts = block.data?.zone_counts;
  const total = counts ? counts.low + counts.medium + counts.high : 0;
  const segments = counts ? buildRiskSegments(counts) : [];

  let cursor = 0;
  const arcs = segments.map((segment) => {
    const length = total > 0 ? (segment.count / total) * CIRCUMFERENCE : 0;
    const from = -cursor;
    cursor += length;
    return { ...segment, length, from };
  });

  const ariaLabel = counts
    ? `Répartition des ${total} clients par niveau de risque : ${segments
        .map((segment) => `${segment.label} ${segment.count} (${segment.percent} %)`)
        .join(", ")}.`
    : "Répartition du risque indisponible.";

  return (
    <section className="rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">Répartition du risque</p>
        <h2 className="mt-1 text-xl font-semibold text-ink">
          Niveaux des clients évalués
        </h2>
      </div>

      {block.loading ? (
        <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
          <div className="h-40 w-40 animate-pulse rounded-full bg-cream-deep" />
          <div className="w-full space-y-3">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-4 w-full animate-pulse rounded bg-cream-deep"
              />
            ))}
          </div>
        </div>
      ) : block.error ? (
        <p className="mt-4 text-sm font-medium text-red-700">{block.error}</p>
      ) : total === 0 ? (
        <p className="mt-5 rounded-xl border border-dashed border-line-strong bg-cream p-5 text-sm text-ink-soft">
          Aucun client évalué pour le moment : la répartition apparaîtra après
          un premier import et une prédiction.
        </p>
      ) : (
        <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-center">
          <svg
            role="img"
            aria-label={ariaLabel}
            viewBox="0 0 160 160"
            className="h-40 w-40 shrink-0"
          >
            <circle
              cx="80"
              cy="80"
              r={RADIUS}
              fill="none"
              className="stroke-brand-100"
              strokeWidth="22"
            />
            {arcs.map((arc) =>
              arc.count > 0 ? (
                <circle
                  key={arc.zone}
                  cx="80"
                  cy="80"
                  r={RADIUS}
                  fill="none"
                  stroke={arc.color}
                  strokeWidth="22"
                  strokeDasharray={`${arc.length} ${CIRCUMFERENCE - arc.length}`}
                  className={styles.donutSegment}
                  style={
                    {
                      transform: "rotate(-90deg)",
                      transformOrigin: "80px 80px",
                      "--dash-from": CIRCUMFERENCE,
                      "--dash-to": arc.from,
                    } as CSSProperties
                  }
                />
              ) : null,
            )}
            <text
              x="80"
              y="76"
              textAnchor="middle"
              className="fill-ink font-display text-2xl font-semibold"
            >
              {total}
            </text>
            <text
              x="80"
              y="94"
              textAnchor="middle"
              className="fill-ink-soft text-xs"
            >
              clients
            </text>
          </svg>

          <ul className="w-full space-y-3" aria-label="Détail par niveau">
            {segments.map((segment) => (
              <li
                key={segment.zone}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <span className="flex items-center gap-2 font-semibold text-ink">
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: segment.color }}
                  />
                  {segment.label}
                </span>
                <span className="text-ink">
                  <span className="font-bold">{segment.count}</span> client
                  {segment.count > 1 ? "s" : ""} · {segment.percent} %
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
