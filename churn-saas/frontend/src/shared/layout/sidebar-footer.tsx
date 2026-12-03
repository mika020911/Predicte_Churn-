"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/features/auth/context/auth-context";
import { isActive } from "./dashboard-nav";

type SidebarFooterProps = {
  collapsed: boolean;
  onNavigate: () => void;
};

export function SidebarFooter({ collapsed, onNavigate }: SidebarFooterProps) {
  const pathname = usePathname();
  const { user } = useAuth();

  const settingsActive = isActive("/dashboard/settings", pathname);

  const initials =
    user?.full_name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U";
  const displayName = user?.full_name ?? "Mon compte";
  const email = user?.email ?? "";

  return (
    <div className="border-t border-blue-100 p-4">
      <nav aria-label="Navigation secondaire">
        <Link
          href="/dashboard/settings"
          aria-current={settingsActive ? "page" : undefined}
          onClick={onNavigate}
          className={`group relative flex items-center gap-3 rounded-xl py-3 font-semibold transition ${
            settingsActive
              ? "bg-blue-100 text-black"
              : "text-black hover:bg-blue-50"
          } ${collapsed ? "px-3 lg:justify-center lg:px-0" : "px-3"}`}
        >
          <img
            src="/icons/parametres.png"
            alt=""
            aria-hidden="true"
            className="h-5 w-5 shrink-0 object-contain"
          />
          <span className={collapsed ? "lg:sr-only" : ""}>Paramètres</span>
          {settingsActive && (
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
              Paramètres
            </span>
          )}
        </Link>
      </nav>

      <div
        tabIndex={collapsed ? 0 : undefined}
        className={`group relative mt-3 flex items-center gap-3 ${
          collapsed ? "lg:justify-center" : ""
        }`}
      >
        <span
          aria-label={`Compte ${displayName}`}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-100 font-bold text-violet-950"
        >
          {initials}
          {collapsed && <span className="sr-only">{displayName}</span>}
        </span>
        <div className={`min-w-0 ${collapsed ? "lg:hidden" : ""}`}>
          <p className="truncate text-sm font-semibold text-black">
            {displayName}
          </p>
          <p className="truncate text-xs text-black">{email}</p>
        </div>
        {collapsed && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-full top-1/2 z-10 ml-3 hidden -translate-y-1/2 whitespace-nowrap rounded-lg bg-blue-950 px-3 py-1.5 text-sm font-semibold text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 lg:block"
          >
            {displayName}
          </span>
        )}
      </div>

      <p
        className={`mt-4 px-3 text-xs leading-5 text-black ${
          collapsed ? "lg:hidden" : ""
        }`}
      >
        Analyse et compréhension du risque client
      </p>
    </div>
  );
}
