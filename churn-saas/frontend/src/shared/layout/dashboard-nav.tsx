"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/features/auth/context/auth-context";
import { canManageSettings } from "@/features/auth/permissions";
import { SidebarFooter } from "./sidebar-footer";

type NavItem = {
  href: string;
  label: string;
  icon: string;
  adminOnly?: boolean;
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
    (item) => !item.adminOnly || canManageSettings(user?.role),
  );

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Fermer le menu"
          onClick={onNavigate}
          className="fixed inset-0 z-40 bg-blue-950/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-blue-100 bg-white transition-transform duration-200 lg:translate-x-0 ${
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
          className="absolute -right-3 top-24 hidden h-7 w-7 items-center justify-center rounded-full border border-blue-200 bg-white shadow-sm hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 lg:flex"
        >
          <img
            src="/icons/barre.png"
            alt=""
            aria-hidden="true"
            className="h-4 w-4 object-contain"
          />
        </button>

        <div
          className={`flex h-20 items-center gap-3 border-b border-blue-100 px-6 ${
            collapsed ? "lg:justify-center lg:px-0" : ""
          }`}
        >
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-800 font-bold text-white"
          >
            CS
          </span>
          <span
            className={`text-xl font-bold text-black ${
              collapsed ? "lg:hidden" : ""
            }`}
          >
            ChurnSight
          </span>
        </div>

        <nav aria-label="Navigation principale" className="flex-1 space-y-2 p-4">
          <p
            className={`px-3 pb-2 pt-3 text-xs font-bold uppercase tracking-wider text-blue-900 ${
              collapsed ? "lg:sr-only" : ""
            }`}
          >
            Espace de travail
          </p>
          {collapsed && (
            <div
              aria-hidden="true"
              className="mx-3 mb-2 hidden border-t border-blue-100 lg:block"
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
                className={`group relative flex items-center gap-3 rounded-xl py-3 font-semibold transition ${
                  active
                    ? "bg-blue-100 text-black"
                    : "text-black hover:bg-blue-50"
                } ${collapsed ? "px-3 lg:justify-center lg:px-0" : "px-3"}`}
              >
                <img
                  src={item.icon}
                  alt=""
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 object-contain"
                />
                <span className={collapsed ? "lg:sr-only" : ""}>
                  {item.label}
                </span>
                {active && (
                  <span
                    aria-hidden="true"
                    className={`ml-auto h-2 w-2 rounded-full bg-blue-800 ${
                      collapsed ? "lg:hidden" : ""
                    }`}
                  />
                )}
                {collapsed && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-full top-1/2 z-10 ml-3 hidden -translate-y-1/2 whitespace-nowrap rounded-lg bg-blue-950 px-3 py-1.5 text-sm font-semibold text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 lg:block"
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
