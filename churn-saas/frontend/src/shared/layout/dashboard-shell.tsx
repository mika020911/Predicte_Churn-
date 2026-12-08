"use client";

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
    <div className="min-h-screen bg-[#f5f8ff] text-black">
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
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-blue-100 bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((open) => !open)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 text-black lg:hidden"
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

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-900">
                ChurnSight
              </p>
              <h1 className="text-lg font-bold text-black sm:text-xl">
                {pageTitle}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            title="Se déconnecter"
            className="flex h-10 items-center gap-2 rounded-xl border border-blue-200 px-3 text-sm font-semibold text-black transition hover:bg-blue-50"
          >
            <img
              src="/icons/logout.png"
              alt=""
              aria-hidden="true"
              className="h-5 w-5 object-contain"
            />
            <span className="hidden sm:inline">Déconnexion</span>
          </button>
        </header>

        <main className="mx-auto max-w-[1500px] p-4 sm:p-8">
          {loading || !token ? (
            <div
              role="status"
              aria-live="polite"
              className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-sm text-blue-900"
            >
              <span
                aria-hidden="true"
                className="h-8 w-8 animate-spin rounded-full border-2 border-blue-200 border-t-blue-700 motion-reduce:animate-none"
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
