"use client";

import { useAuth } from "@/features/auth/context/auth-context";
import { canImport } from "@/features/auth/permissions";
import { ImportMappingForm } from "@/features/imports/components/import-mapping-form";

export default function ImportsPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="text-ink">Chargement…</div>;
  }

  if (!canImport(user?.role)) {
    return (
      <div className="mx-auto max-w-3xl space-y-3 text-ink">
        <h1 className="font-display text-3xl font-semibold tracking-display text-ink sm:text-[2.5rem] sm:leading-[1.1]">Import de fichiers</h1>
        <p className="rounded-xl border border-line-strong bg-brand-50 p-4 text-brand-900">
          Votre rôle (lecture seule) ne permet pas d&apos;importer des fichiers.
          Vous pouvez consulter l&apos;historique des imports.
        </p>
      </div>
    );
  }

  return <ImportMappingForm />;
}
