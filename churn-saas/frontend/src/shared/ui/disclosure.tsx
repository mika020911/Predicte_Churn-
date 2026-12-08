import type { ReactNode } from "react";
import { cn } from "./cn";

/**
 * Section repliable (fermée par défaut) basée sur <details> : accessible au
 * clavier et aux lecteurs d'écran sans JavaScript.
 */
export function Disclosure({
  title,
  meta,
  children,
  defaultOpen = false,
  className,
}: {
  title: string;
  meta?: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}) {
  return (
    <details
      open={defaultOpen}
      className={cn("group border-line [&:not(:first-child)]:border-t", className)}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-cream sm:px-7 [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 items-baseline gap-3">
          <span className="font-semibold text-ink">{title}</span>
          {meta ? <span className="truncate text-sm text-ink-soft">{meta}</span> : null}
        </span>
        <span
          aria-hidden="true"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line text-ink-soft transition-transform duration-200 group-open:rotate-180"
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5">
            <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </summary>
      <div className="px-5 pb-6 sm:px-7">{children}</div>
    </details>
  );
}
