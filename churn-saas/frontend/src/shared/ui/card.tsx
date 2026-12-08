import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";

type CardProps = HTMLAttributes<HTMLElement> & {
  as?: "section" | "article" | "div" | "header";
  padded?: boolean;
};

export function Card({
  as: Tag = "section",
  padded = true,
  className,
  ...props
}: CardProps) {
  return (
    <Tag
      className={cn(
        "rounded-card border border-line bg-white shadow-card",
        padded && "p-5 sm:p-7",
        className,
      )}
      {...props}
    />
  );
}

/** En-tête de carte : petit sur-titre, titre et action optionnelle à droite. */
export function CardHeader({
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h2 className="mt-1 text-xl font-semibold text-ink">{title}</h2>
        {description ? (
          <p className="mt-1.5 text-sm leading-6 text-ink-soft">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Eyebrow({
  children,
  className,
  tone = "brand",
}: {
  children: ReactNode;
  className?: string;
  tone?: "brand" | "inverse";
}) {
  return (
    <p
      className={cn(
        "text-xs font-semibold uppercase tracking-[0.14em]",
        tone === "brand" ? "text-brand-700" : "text-accent",
        className,
      )}
    >
      {children}
    </p>
  );
}

/** Lien discret « Voir tout → » utilisé dans les en-têtes de carte. */
export function CardLinkLabel({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 underline-offset-4 group-hover:underline">
      {children}
      <span aria-hidden="true">→</span>
    </span>
  );
}
