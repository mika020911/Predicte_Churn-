"use client";

import { useAuth } from "@/features/auth/context/auth-context";
import { DashboardContent } from "@/features/dashboard/components/dashboard-content";
import { ButtonArrow, ButtonLink, Eyebrow } from "@/shared/ui";

function greeting(): string {
  const hour = new Date().getHours();
  return hour >= 18 || hour < 5 ? "Bonsoir" : "Bonjour";
}

export default function DashboardPage() {
  const { user } = useAuth();
  const firstName = user?.full_name?.trim().split(/\s+/)[0];

  return (
    <div className="space-y-10">
      <section className="relative isolate overflow-hidden rounded-panel bg-ink px-6 py-8 text-white sm:px-10 sm:py-12">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 opacity-[0.07] [background-image:linear-gradient(rgb(255_255_255)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]"
        />
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-32 -z-10 h-96 w-96 rounded-full bg-brand-600/50 blur-3xl"
        />

        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <Eyebrow tone="inverse">Tableau de bord</Eyebrow>
            <h1 className="mt-3 font-display text-4xl font-semibold tracking-display sm:text-5xl">
              {greeting()}
              {firstName ? ` ${firstName}` : ""}.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-white/75 sm:text-lg">
              Suivez l’activité de votre organisation, importez des données et
              consultez les clients qui nécessitent votre attention.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/dashboard/imports" variant="inverse" size="lg">
              Importer un fichier
            </ButtonLink>
            <ButtonLink href="/dashboard/customers" variant="inverse-outline" size="lg">
              Voir les clients
              <ButtonArrow />
            </ButtonLink>
          </div>
        </div>
      </section>

      <DashboardContent />
    </div>
  );
}
