"use client";

import { useState } from "react";
import { useAuth } from "@/features/auth/context/auth-context";
import {
  downloadImportTemplate,
  previewCsv,
  saveColumnMapping,
  uploadCsv,
} from "../api/imports-api";
import type {
ImportPreview,
ImportBatch,
} from "../types"
import { importStatusLabel } from "../status";
import { FileDropzone } from "./file-dropzone";

export function ImportMappingForm() {
  const { token } = useAuth();

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [mapping, setMapping] = useState<Record<string, string | null>>({});
  // Plans classés du moins cher (haut de la liste) au plus cher (bas de la liste)
  const [planOrder, setPlanOrder] = useState<string[]>([]);
  const [batch, setBatch] = useState<ImportBatch | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [loadingImport, setLoadingImport] = useState(false);
  const [templateLoading, setTemplateLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleFile(nextFile: File | null) {
    setFile(nextFile);
    setPreview(null);
    setMapping({});
    setPlanOrder([]);
    setBatch(null);
    setError(null);
  }

  async function handleTemplate() {
    setError(null);

    if (!token) {
      setError("Connectez-vous pour télécharger le modèle.");
      return;
    }

    setTemplateLoading(true);

    try {
      await downloadImportTemplate(token);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de télécharger le modèle.",
      );
    } finally {
      setTemplateLoading(false);
    }
  }

  async function handlePreview() {
    setError(null);
    setBatch(null);

    if (!token) {
      setError("Connectez-vous pour importer un fichier.");
      return;
    }

    if (!file) {
      setError("Sélectionnez un fichier CSV ou Excel.");
      return;
    }

    if (!/\.(csv|xlsx)$/i.test(file.name)) {
      setError("Le fichier doit avoir l’extension .csv ou .xlsx.");
      return;
    }

    setLoadingPreview(true);

    try {
      const result = await previewCsv(token, file);
      setPreview(result);
      setPlanOrder(result.proposed_plan_order);

      const initialMapping: Record<string, string | null> = {};
      for (const field of result.fields) {
        initialMapping[field.field] = field.mapped_to;
      }
      setMapping(initialMapping);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de lire l’aperçu du CSV.",
      );
    } finally {
      setLoadingPreview(false);
    }
  }

  async function refreshPlans(nextMapping: Record<string, string | null>) {
    // Le choix de la colonne « plan » a changé : on relit ses valeurs côté serveur
    if (!token || !file) return;
    try {
      const result = await previewCsv(token, file, nextMapping);
      setPreview(result);
      setPlanOrder(result.proposed_plan_order);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de lire les plans du fichier.",
      );
    }
  }

  function updateMapping(field: string, csvColumn: string) {
    const nextMapping = { ...mapping, [field]: csvColumn || null };
    setMapping(nextMapping);
    setBatch(null);

    if (field === "plan") {
      if (csvColumn) {
        void refreshPlans(nextMapping);
      } else {
        setPlanOrder([]);
      }
    }
  }

  function movePlan(index: number, direction: -1 | 1) {
    setPlanOrder((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setBatch(null);
  }

  function mappingProblems(): string[] {
    if (!preview) return [];

    const problems: string[] = [];

    for (const field of preview.fields) {
      if (field.required && !mapping[field.field]) {
        problems.push(`Le champ obligatoire « ${field.field} » n’est pas associé.`);
      }
    }

    const assignedColumns = Object.values(mapping).filter(
      (value): value is string => Boolean(value),
    );
    const duplicates = Array.from(new Set(
      assignedColumns.filter(
        (column, index) => assignedColumns.indexOf(column) !== index,
      ),
    ));

    if (duplicates.length > 0) {
      problems.push(
        `Une colonne est utilisée plusieurs fois : ${duplicates.join(", ")}.`,
      );
    }

    if (mapping.plan && planOrder.length === 0) {
      problems.push("Classez vos plans du moins cher au plus cher.");
    }

    return problems;
  }

  async function handleImport() {
    setError(null);
    setBatch(null);

    if (!token || !file || !preview) {
      setError("Sélectionnez un fichier et prévisualisez-le avant l’import.");
      return;
    }

    const problems = mappingProblems();
    if (problems.length > 0) {
      setError(problems.join(" "));
      return;
    }

    setLoadingImport(true);

    try {
      await saveColumnMapping(token, mapping, mapping.plan ? planOrder : []);
      const result = await uploadCsv(token, file, mapping);
      setBatch(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "L’import du fichier a échoué.",
      );
    } finally {
      setLoadingImport(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 text-ink">
      <FileDropzone
        file={file}
        onFile={handleFile}
        onTemplate={handleTemplate}
        templateLoading={templateLoading}
        error={error}
        disabled={loadingPreview || loadingImport}
      >
        <button
          type="button"
          onClick={handlePreview}
          disabled={!file || loadingPreview || loadingImport}
          className="rounded-full bg-brand-700 px-5 py-2 font-semibold text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
        >
          {loadingPreview ? "Lecture du fichier…" : "Prévisualiser"}
        </button>
      </FileDropzone>

      {preview && (
        <section className="space-y-5 rounded-xl border border-line-strong bg-white p-6">
          <div>
            <h2 className="text-xl font-semibold text-ink">
              Association des colonnes
            </h2>
            <p className="mt-1 text-ink-soft">
              Les champs marqués « obligatoire » doivent être associés.
            </p>
          </div>

          {preview.fields.map((field) => (
            <label
              key={field.field}
              className="grid gap-2 sm:grid-cols-2 sm:items-center"
            >
              <span className="font-medium text-ink">
                {field.field}
                {field.required ? " (obligatoire)" : " (facultatif)"}
              </span>

              <select
                value={mapping[field.field] ?? ""}
                onChange={(event) =>
                  updateMapping(field.field, event.target.value)
                }
                className="rounded-md border border-line-strong bg-white px-3 py-2 text-ink"
              >
                <option value="">— Ne pas associer —</option>
                {preview.csv_columns.map((column) => (
                  <option key={column} value={column}>
                    {column}
                  </option>
                ))}
              </select>
            </label>
          ))}

          {preview.ignored_columns.length > 0 && (
            <p className="text-ink-soft">
              Colonnes non utilisées détectées :{" "}
              {preview.ignored_columns.join(", ")}
            </p>
          )}

          {preview.unknown_contract_values.length > 0 && (
            <p className="rounded-md border border-amber-300 bg-amber-50 p-3 text-amber-950">
              Valeurs de contrat non reconnues :{" "}
              {preview.unknown_contract_values.join(", ")}. Elles pourront
              apparaître comme anomalies à l’import.
            </p>
          )}

          {mapping.plan && planOrder.length > 0 && (
            <div className="space-y-3 rounded-md border border-line-strong p-4">
              <div>
                <h3 className="font-semibold text-ink">
                  Classement des plans
                </h3>
                <p className="mt-1 text-ink-soft">
                  Classez les plans du moins cher (en haut) au plus cher (en
                  bas). Le modèle utilise ce rang, jamais le nom du plan.
                </p>
              </div>

              {preview.unknown_plan_values.length > 0 && (
                <p className="rounded-md border border-amber-300 bg-amber-50 p-3 text-amber-950">
                  Nouveaux plans à placer :{" "}
                  {preview.unknown_plan_values.join(", ")}.
                </p>
              )}

              <ol className="space-y-2">
                {planOrder.map((plan, index) => (
                  <li
                    key={plan}
                    className="flex items-center justify-between gap-3 rounded-md border border-line-strong bg-white px-3 py-2 text-ink"
                  >
                    <span>
                      {index + 1}. {plan}
                      <span className="ml-2 text-sm text-slate-700">
                        (rang{" "}
                        {planOrder.length > 1
                          ? (index / (planOrder.length - 1)).toFixed(2)
                          : "0.50"}
                        )
                      </span>
                    </span>
                    <span className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => movePlan(index, -1)}
                        disabled={index === 0}
                        aria-label={`Monter le plan ${plan}`}
                        className="rounded-md border border-line-strong px-2 py-1 disabled:opacity-40"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => movePlan(index, 1)}
                        disabled={index === planOrder.length - 1}
                        aria-label={`Descendre le plan ${plan}`}
                        className="rounded-md border border-line-strong px-2 py-1 disabled:opacity-40"
                      >
                        ↓
                      </button>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {preview.sample_rows.length > 0 && (
            <div>
              <h3 className="mb-2 font-semibold text-ink">
                Aperçu des premières lignes
              </h3>
              <pre className="max-h-64 overflow-auto rounded-md border border-line-strong bg-white p-3 text-sm text-ink">
                {JSON.stringify(preview.sample_rows, null, 2)}
              </pre>
            </div>
          )}

          <button
            type="button"
            onClick={handleImport}
            disabled={loadingImport || loadingPreview}
            className="rounded-md bg-emerald-700 px-5 py-2 font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loadingImport ? "Import en cours…" : "Confirmer et importer"}
          </button>
        </section>
      )}

      {batch && (
        <section
          aria-live="polite"
          className="space-y-3 rounded-xl border border-line-strong bg-white p-6"
        >
          <h2 className="text-xl font-semibold text-ink">Rapport d’import</h2>
          <p className="text-ink-soft">
            Statut : {importStatusLabel(batch.status)} — lignes lues : {batch.total_rows} —{" "}
            importées : {batch.imported_rows} — erreurs : {batch.error_rows}
          </p>

          {batch.error_message && (
            <p className="text-red-900">{batch.error_message}</p>
          )}

          {batch.anomaly_report && batch.anomaly_report.length > 0 && (
            <ul className="list-inside list-disc space-y-1 text-ink">
              {batch.anomaly_report.map((anomaly, index) => (
                <li key={`${anomaly.row_number}-${index}`}>
                  Ligne {anomaly.row_number}
                  {anomaly.external_id
                    ? ` (${anomaly.external_id})`
                    : ""}
                  : {anomaly.message}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}