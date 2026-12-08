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

        <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
          <p className="font-semibold text-blue-900">Accès rapides</p>
          <h2 className="mt-1 text-xl font-bold text-black">
            Continuer votre travail
          </h2>

          <div className="mt-5 space-y-3">
            <Link
              href="/dashboard/customers"
              className="flex items-center justify-between rounded-xl border border-blue-100 p-4 font-semibold text-black transition hover:bg-blue-50"
            >
              Consulter les clients
              <span aria-hidden="true" className="text-blue-900">
                →
              </span>
            </Link>

            <Link
              href="/dashboard/imports"
              className="flex items-center justify-between rounded-xl border border-blue-100 p-4 font-semibold text-black transition hover:bg-blue-50"
            >
              Lancer un nouvel import
              <span aria-hidden="true" className="text-blue-900">
                →
              </span>
            </Link>

            <Link
              href="/dashboard/imports/history"
              className="flex items-center justify-between rounded-xl border border-blue-100 p-4 font-semibold text-black transition hover:bg-blue-50"
            >
              Ouvrir l’historique
              <span aria-hidden="true" className="text-blue-900">
                →
              </span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
