"use client";

import { useId, useState, type ChangeEvent, type DragEvent, type ReactNode } from "react";
import { ALLOWED_EXTENSIONS, MAX_UPLOAD_MB } from "../constants";

type FileDropzoneProps = {
  file: File | null;
  onFile: (file: File | null) => void;
  onTemplate: () => void;
  templateLoading: boolean;
  error: string | null;
  disabled?: boolean;
  children?: ReactNode;
};

function formatFileSize(size: number): string {
  if (size < 1024 * 1024) {
    return `${Math.max(1, Math.round(size / 1024))} Ko`;
  }
  return `${(size / (1024 * 1024)).toFixed(1).replace(".", ",")} Mo`;
}

function validateFile(file: File): string | null {
  const name = file.name.toLowerCase();
  const allowed = ALLOWED_EXTENSIONS.some((extension) =>
    name.endsWith(extension),
  );

  if (!allowed) {
    return "Le fichier doit avoir l’extension .csv ou .xlsx.";
  }

  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
    return `Fichier trop volumineux : ${MAX_UPLOAD_MB} Mo maximum.`;
  }

  return null;
}

export function FileDropzone({
  file,
  onFile,
  onTemplate,
  templateLoading,
  error,
  disabled = false,
  children,
}: FileDropzoneProps) {
  const inputId = useId();
  const [dragOver, setDragOver] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const message = localError ?? error;

  function selectFile(nextFile: File) {
    const problem = validateFile(nextFile);

    if (problem) {
      setLocalError(problem);
      return;
    }

    setLocalError(null);
    onFile(nextFile);
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const nextFile = event.target.files?.[0] ?? null;
    // Permet de re-sélectionner le même fichier après une erreur.
    event.target.value = "";

    if (nextFile) {
      selectFile(nextFile);
    }
  }

  function handleDragEnter(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    if (!disabled) setDragOver(true);
  }

  function handleDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    if (!disabled) setDragOver(true);
  }

  function handleDragLeave(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragOver(false);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragOver(false);

    if (disabled) return;

    const files = event.dataTransfer.files;
    const firstFile = files?.[0] ?? null;
    if (!firstFile) return;

    if (files.length > 1) {
      const problem = validateFile(firstFile);
      if (problem) {
        setLocalError(problem);
        return;
      }

      setLocalError("Un seul fichier à la fois : seul le premier est pris.");
      onFile(firstFile);
      return;
    }

    selectFile(firstFile);
  }

  return (
    <div className="relative isolate">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -right-32 -top-20 h-96 w-96 rounded-full bg-blue-100/70 blur-3xl" />
        <div className="absolute -left-40 top-52 h-96 w-96 rounded-full bg-violet-100/70 blur-3xl" />
      </div>

      <div className="mx-auto max-w-2xl rounded-3xl border border-blue-100 bg-white p-6 shadow-xl sm:p-8">
        <header className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-white">
            <img
              src="/icons/importation-de-fichiers.png"
              alt=""
              aria-hidden="true"
              className="h-6 w-6 object-contain"
            />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-black">
              Importer des clients
            </h1>
            <p className="mt-1 text-black">
              Ajoutez vos clients à partir d’un fichier CSV ou Excel. Vous
              vérifierez ensuite les colonnes avant l’import.
            </p>
          </div>
        </header>

        <div className="mt-6 space-y-3">
          <span className="block font-semibold text-black">
            Fichier à importer
          </span>

          <label
            htmlFor={inputId}
            aria-disabled={disabled || undefined}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`flex h-64 cursor-pointer flex-col items-center justify-center rounded-2xl border bg-white px-6 text-center transition-colors duration-200 ease-out focus-within:border-blue-700 focus-within:ring-4 focus-within:ring-blue-100 motion-reduce:transition-none ${
              dragOver
                ? "border-blue-700 bg-blue-50"
                : "border-blue-200 bg-white"
            } ${disabled ? "pointer-events-none opacity-60" : ""}`}
          >
            <span
              className={`flex h-11 w-11 items-center justify-center rounded-xl border border-blue-100 bg-white transition-transform duration-200 ease-out motion-reduce:transition-none ${
                dragOver ? "-translate-y-1" : ""
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="h-5 w-5 text-blue-800"
              >
                <path d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z" />
              </svg>
            </span>

            <p className="mt-3 text-sm">
              <span className="font-semibold text-black">
                Cliquez pour choisir un fichier
              </span>{" "}
              <span className="text-blue-900">ou glissez-déposez</span>
            </p>
            <p className="mt-1 text-xs text-blue-900">
              CSV ou Excel (.xlsx) · {MAX_UPLOAD_MB} Mo max
            </p>

            <input
              id={inputId}
              type="file"
              accept=".csv,.xlsx"
              onChange={handleInputChange}
              disabled={disabled}
              className="sr-only"
            />
          </label>

          {message && (
            <p
              role="alert"
              className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-950"
            >
              {message}
            </p>
          )}

          {file && (
            <div
              key={`${file.name}-${file.size}-${file.lastModified}`}
              className="import-fade-up flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-black">
                  {file.name}
                </p>
                <p className="text-xs text-black">
                  {formatFileSize(file.size)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onFile(null)}
                aria-label="Retirer le fichier"
                className="shrink-0 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-sm font-semibold text-black transition hover:bg-blue-50 motion-reduce:transition-none"
              >
                Retirer
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onTemplate}
            disabled={templateLoading}
            className="w-full rounded-xl border border-blue-200 bg-white py-3 font-semibold text-black transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
          >
            {templateLoading
              ? "Téléchargement…"
              : "Télécharger le modèle de fichier"}
          </button>

          {children}
        </div>
      </div>
    </div>
  );
}
