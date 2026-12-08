"use client";

import { BrandMark } from "./brand-mark";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/features/auth/context/auth-context";
import { canManageSettings, canWrite } from "@/features/auth/permissions";
import { SidebarFooter } from "./sidebar-footer";

type NavItem = {
  href: string;
  label: string;
  icon: string;
  adminOnly?: boolean;
  writerOnly?: boolean;
};

const navItems: NavItem[] = [
  { href: "/dashboard", label: "Vue d’ensemble", icon: "/icons/maison.png" },
  { href: "/dashboard/customers", label: "Clients", icon: "/icons/client.png" },
  {
    href: "/dashboard/actions",
    label: "Actions",
    icon: "/icons/action.png",
  },
  {
    href: "/dashboard/simulator",
    label: "Simulateur",
    icon: "/icons/simulateur.svg",
    writerOnly: true,
  },
  {
    href: "/dashboard/imports",
    label: "Importer des fichiers",
    icon: "/icons/importation-de-fichiers.png",
  },
  {
    href: "/dashboard/imports/history",
    label: "Historique",
    icon: "/icons/historique.png",
  },
  {
    href: "/dashboard/team",
    label: "Équipe",
    icon: "/icons/equipe.png",
    adminOnly: true,
  },
];

export function isActive(href: string, pathname: string) {
  if (href === "/dashboard") return pathname === href;

  if (href === "/dashboard/imports") {
    return (
      pathname === href ||
      (pathname.startsWith(`${href}/`) &&
        !pathname.startsWith(`${href}/history`))
    );
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

type DashboardNavProps = {
  mobileOpen: boolean;
  onNavigate: () => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  transitionsReady?: boolean;
};

export function DashboardNav({
  mobileOpen,
  onNavigate,
  collapsed,
  onToggleCollapsed,
  transitionsReady = false,
}: DashboardNavProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const visibleItems = navItems.filter(
    (item) =>
      (!item.adminOnly || canManageSettings(user?.role)) &&
      (!item.writerOnly || canWrite(user?.role)),
  );

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Fermer le menu"
          onClick={onNavigate}
          className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-line bg-white transition-transform duration-200 lg:translate-x-0 ${
          collapsed ? "lg:w-20" : "lg:w-[270px]"
        } ${
          transitionsReady
            ? "lg:transition-[width] lg:duration-200 lg:ease-in-out motion-reduce:lg:transition-none"
            : ""
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-label={
            collapsed
              ? "Développer la barre latérale"
              : "Réduire la barre latérale"
          }
          aria-expanded={!collapsed}
          className="absolute -right-3 top-[4.75rem] hidden h-7 w-7 items-center justify-center rounded-full border border-line-strong bg-white shadow-card hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 lg:flex"
        >
          <img
            src="/icons/barre.png"
            alt=""
            aria-hidden="true"
            className="h-4 w-4 object-contain"
          />
        </button>

        <div
          className={`flex h-16 items-center gap-3 border-b border-line px-6 ${
            collapsed ? "lg:justify-center lg:px-0" : ""
          }`}
        >
          <BrandMark className="h-10 w-10" />
          <span
            className={`font-display text-lg font-semibold tracking-tight text-ink ${
              collapsed ? "lg:hidden" : ""
            }`}
          >
            ChurnSight
          </span>
        </div>

        <nav aria-label="Navigation principale" className="flex-1 space-y-1 p-4">
          <p
            className={`px-3 pb-2 pt-3 text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-ink-soft ${
              collapsed ? "lg:sr-only" : ""
            }`}
          >
            Espace de travail
          </p>
          {collapsed && (
            <div
              aria-hidden="true"
              className="mx-3 mb-2 hidden border-t border-line lg:block"
            />
          )}

          {visibleItems.map((item) => {
            const active = isActive(item.href, pathname);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={onNavigate}
                className={`group relative flex items-center gap-3 rounded-xl py-2.5 text-[0.9375rem] font-medium transition-colors ${
                  active
                    ? "bg-brand-50 font-semibold text-brand-800"
                    : "text-ink-soft hover:bg-cream hover:text-ink"
                } ${collapsed ? "px-3 lg:justify-center lg:px-0" : "px-3"}`}
              >
                <img
                  src={item.icon}
                  alt=""
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 object-contain opacity-80"
                />
                <span className={collapsed ? "lg:sr-only" : ""}>
                  {item.label}
                </span>
                {active && (
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-brand-700 ${
                      collapsed ? "lg:hidden" : ""
                    }`}
                  />
                )}
                {collapsed && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-full top-1/2 z-10 ml-3 hidden -translate-y-1/2 whitespace-nowrap rounded-lg bg-ink px-3 py-1.5 text-sm font-semibold text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 lg:block"
                  >
                    {item.label}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <SidebarFooter collapsed={collapsed} onNavigate={onNavigate} />
      </aside>
    </>
  );
}
