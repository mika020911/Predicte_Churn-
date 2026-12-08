"use client";

import { buttonClasses } from "@/shared/ui";
import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/context/auth-context";
import { DashboardNav } from "./dashboard-nav";

const pageTitles: Array<{ prefix: string; title: string }> = [
  { prefix: "/dashboard/customers", title: "Clients" },
  { prefix: "/dashboard/imports/history", title: "Historique des imports" },
  { prefix: "/dashboard/imports", title: "Import de fichiers" },
  { prefix: "/dashboard/settings", title: "Paramètres" },
  { prefix: "/dashboard/actions", title: "Actions de rétention" },
  { prefix: "/dashboard/team", title: "Équipe" },
  { prefix: "/dashboard/simulator", title: "Simulateur" },
  { prefix: "/dashboard", title: "Vue d’ensemble" },
];

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { token, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [transitionsReady, setTransitionsReady] = useState(false);

  // Garde d'authentification : sans session valide, retour à la connexion.
  useEffect(() => {
    if (!loading && !token) {
      router.replace("/auth/login");
    }
  }, [loading, token, router]);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem("churnsight_sidebar_collapsed") === "1");
    } catch {
      // localStorage indisponible : on garde l'état par défaut.
    }
    setTransitionsReady(true);
  }, []);

  useEffect(() => {
    if (!transitionsReady) return;

    try {
      localStorage.setItem(
        "churnsight_sidebar_collapsed",
        collapsed ? "1" : "0",
      );
    } catch {
      // localStorage indisponible : la préférence n'est pas persistée.
    }
  }, [collapsed, transitionsReady]);

  const pageTitle =
    pageTitles.find(
      (item) =>
        pathname === item.prefix || pathname.startsWith(`${item.prefix}/`),
    )?.title ?? "ChurnSight";

  return (
    <div className="min-h-screen bg-cream text-ink">
      <DashboardNav
        mobileOpen={mobileOpen}
        onNavigate={() => setMobileOpen(false)}
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed((value) => !value)}
        transitionsReady={transitionsReady}
      />

      <div
        className={`min-h-screen ${
          transitionsReady
            ? "lg:transition-[padding] lg:duration-200 lg:ease-in-out motion-reduce:lg:transition-none"
            : ""
        } ${collapsed ? "lg:pl-20" : "lg:pl-[270px]"}`}
      >
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-white/85 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((open) => !open)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-line-strong text-ink transition-colors hover:bg-cream lg:hidden"
            >
              {mobileOpen ? (
                <span aria-hidden="true" className="text-2xl leading-none">
                  ×
                </span>
              ) : (
                <span aria-hidden="true" className="text-xl leading-none">
                  ☰
                </span>
              )}
            </button>

            <nav aria-label="Fil d’Ariane" className="flex items-center gap-2 text-sm">
              <span className="hidden text-ink-soft sm:inline">ChurnSight</span>
              <span aria-hidden="true" className="hidden text-line-strong sm:inline">
                /
              </span>
              <span aria-current="page" className="font-semibold text-ink">
                {pageTitle}
              </span>
            </nav>
          </div>

          <button
            type="button"
            onClick={logout}
            title="Se déconnecter"
            className={buttonClasses({ variant: "secondary", size: "sm", className: "px-3 sm:px-4" })}
          >
            <img
              src="/icons/logout.png"
              alt=""
              aria-hidden="true"
              className="h-4 w-4 object-contain"
            />
            <span className="hidden sm:inline">Déconnexion</span>
          </button>
        </header>

        <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-8 sm:py-10">
          {loading || !token ? (
            <div
              role="status"
              aria-live="polite"
              className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-sm text-brand-900"
            >
              <span
                aria-hidden="true"
                className="h-8 w-8 animate-spin rounded-full border-2 border-line-strong border-t-brand-700 motion-reduce:animate-none"
              />
              {loading ? "Chargement de votre espace…" : "Redirection vers la connexion…"}
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
