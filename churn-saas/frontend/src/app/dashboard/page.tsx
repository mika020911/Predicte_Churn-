"use client";

import Link from "next/link";
import { useAuth } from "@/features/auth/context/auth-context";
import { DashboardContent } from "@/features/dashboard/components/dashboard-content";

export default function DashboardPage() {
  const { user } = useAuth();
  const firstName = user?.full_name?.trim().split(/\s+/)[0];

  return (
    <div className="space-y-8">
      <section className="relative isolate overflow-hidden rounded-3xl bg-blue-950 p-6 text-white sm:p-10">
        <div
          aria-hidden="true"
          className="absolute -right-10 -top-20 -z-10 h-72 w-72 rounded-full bg-blue-500/40 blur-3xl"
        />
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-200">
            Tableau de bord
          </p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
            Bonjour{firstName ? ` ${firstName}` : ""}
          </h2>
          <p className="mt-3 max-w-2xl leading-7 text-white">
            Suivez l’activité de votre organisation, importez des données et
            consultez les clients qui nécessitent votre attention.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/dashboard/imports"
              className="rounded-xl bg-white px-5 py-3 font-semibold text-blue-950 hover:bg-blue-50"
            >
              Importer un fichier
            </Link>
            <Link
              href="/dashboard/customers"
              className="rounded-xl border border-white/60 px-5 py-3 font-semibold text-white hover:bg-white/10"
            >
              Voir les clients
            </Link>
          </div>
        </div>
      </section>

      <DashboardContent />
    </div>
  );
}
