"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/features/auth/context/auth-context";
import {
  failedDashboard,
  getDashboardData,
  pendingDashboard,
} from "../api/dashboard-api";
import type { DashboardData } from "../types";
import { OverviewCards } from "./overview-cards";
import { RiskDistribution } from "./risk-distribution";
import { TopRiskCustomers } from "./top-risk-customers";
import { RiskFactors } from "./risk-factors";
import { UpcomingActions } from "./upcoming-actions";
import { RecentImports } from "./recent-imports";

export function DashboardContent() {
  const { token, loading: authLoading } = useAuth();
  const [dashboard, setDashboard] = useState<DashboardData>(pendingDashboard);

  useEffect(() => {
    if (authLoading) return;

    if (!token) {
      setDashboard(
        failedDashboard("Connectez-vous pour consulter le tableau de bord."),
      );
      return;
    }

    let cancelled = false;
    setDashboard(pendingDashboard());

    void getDashboardData(token).then((data) => {
      if (!cancelled) setDashboard(data);
    });

    return () => {
      cancelled = true;
    };
  }, [token, authLoading]);

  return (
    <div className="space-y-8">
      <OverviewCards
        summary={dashboard.summary}
        overdue={dashboard.overdueActions}
        todo={dashboard.todoActions}
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_1.5fr]">
        <RiskDistribution block={dashboard.summary} />
        <TopRiskCustomers block={dashboard.topRisk} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <RiskFactors block={dashboard.highRisk} />
        <UpcomingActions
          todo={dashboard.todoActions}
          overdue={dashboard.overdueActions}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <RecentImports block={dashboard.imports} />

        <section className="rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">Accès rapides</p>
          <h2 className="mt-1 text-xl font-semibold text-ink">
            Continuer votre travail
          </h2>

          <div className="mt-5 space-y-3">
            <Link
              href="/dashboard/customers"
              className="flex items-center justify-between rounded-xl border border-line p-4 font-semibold text-ink transition hover:bg-cream"
            >
              Consulter les clients
              <span aria-hidden="true" className="text-brand-900">
                →
              </span>
            </Link>

            <Link
              href="/dashboard/imports"
              className="flex items-center justify-between rounded-xl border border-line p-4 font-semibold text-ink transition hover:bg-cream"
            >
              Lancer un nouvel import
              <span aria-hidden="true" className="text-brand-900">
                →
              </span>
            </Link>

            <Link
              href="/dashboard/imports/history"
              className="flex items-center justify-between rounded-xl border border-line p-4 font-semibold text-ink transition hover:bg-cream"
            >
              Ouvrir l’historique
              <span aria-hidden="true" className="text-brand-900">
                →
              </span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
