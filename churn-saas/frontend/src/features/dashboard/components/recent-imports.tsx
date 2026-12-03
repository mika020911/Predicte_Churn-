import Link from "next/link";
import type { ImportBatchSummary } from "@/features/imports/types";
import {
  importStatusClass,
  importStatusLabel,
} from "@/features/imports/status";
import type { DashboardBlock } from "../types";
import {
  formatDateTime,
  latestImport,
  successRate,
} from "../utils";

interface RecentImportsProps {
  block: DashboardBlock<ImportBatchSummary[]>;
}

export function RecentImports({ block }: RecentImportsProps) {
  const imports = block.data ?? [];
  const last = latestImport(imports);

  return (
    <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-blue-900">Imports</p>
          <h2 className="mt-1 text-xl font-bold text-black">Récents</h2>
          {!block.loading && !block.error && last && (
            <p className="mt-2 text-sm text-black">
              Dernier import : {formatDateTime(last.created_at)}
            </p>
          )}
        </div>
        <Link
          href="/dashboard/imports/history"
          className="font-semibold text-blue-900 underline underline-offset-4"
        >
          Tout l’historique
        </Link>
      </div>

      {block.loading ? (
        <div className="mt-5 space-y-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-16 w-full animate-pulse rounded-xl bg-blue-50"
            />
          ))}
        </div>
      ) : block.error ? (
        <p className="mt-4 text-sm font-medium text-red-700">{block.error}</p>
      ) : imports.length === 0 ? (
        <div className="mt-5 rounded-xl bg-blue-50 p-5">
          <p className="font-semibold text-black">
            Aucun import pour le moment.
          </p>
          <Link
            href="/dashboard/imports"
            className="mt-3 inline-block font-semibold text-blue-900 underline underline-offset-4"
          >
            Importer votre premier CSV
          </Link>
        </div>
      ) : (
        <div className="mt-5 divide-y divide-blue-100">
          {imports.slice(0, 5).map((item) => {
            const rate = successRate(item);

            return (
              <Link
                key={item.import_batch_id}
                href={`/dashboard/imports/${item.import_batch_id}`}
                className="flex flex-col gap-2 py-4 transition hover:bg-blue-50 sm:flex-row sm:items-center sm:justify-between sm:px-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-black">
                    {item.filename}
                  </p>
                  <p className="mt-1 text-sm text-black">
                    {formatDateTime(item.created_at)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-sm text-black">
                  <span className="font-semibold">
                    {item.imported_rows}/{item.total_rows} · {rate ?? "—"} % de
                    réussite
                  </span>
                  <span>{item.error_rows} erreurs</span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${importStatusClass(item.status)}`}
                  >
                    {importStatusLabel(item.status)}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
