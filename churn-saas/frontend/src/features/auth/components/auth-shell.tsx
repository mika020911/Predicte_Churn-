import Image from "next/image";
import type { ReactNode } from "react";
import { Brand } from "@/shared/layout/brand";
import { Eyebrow } from "@/shared/ui";

type AuthShellProps = {
  children: ReactNode;
  eyebrow: string;
  title: ReactNode;
  text: string;
  points?: string[];
};

/**
 * Mise en page commune des écrans d’authentification : formulaire à gauche,
 * panneau de marque sombre à droite (masqué sur mobile).
 */
export function AuthShell({ children, eyebrow, title, text, points = [] }: AuthShellProps) {
  return (
    <div className="grid min-h-screen bg-cream text-ink lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <section className="flex flex-col px-5 py-6 sm:px-10 lg:px-16 xl:px-24">
        <Brand />
        <div className="flex flex-1 items-center py-10">
          <div className="mx-auto w-full max-w-md">{children}</div>
        </div>
        <p className="text-xs text-ink-soft">
          © {new Date().getFullYear()} ChurnSight · Prédiction et compréhension du risque client
        </p>
      </section>

      <aside className="relative isolate hidden overflow-hidden bg-ink p-4 lg:block">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 opacity-[0.08] [background-image:linear-gradient(rgb(255_255_255)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-40 -right-32 -z-10 h-[34rem] w-[34rem] rounded-full bg-brand-600/40 blur-3xl"
        />

        <div className="flex h-full flex-col justify-between p-10 text-white xl:p-16">
          <div className="max-w-lg">
            <Eyebrow tone="inverse">{eyebrow}</Eyebrow>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.08] tracking-display xl:text-[3.25rem]">
              {title}
            </h1>
            <p className="mt-5 max-w-md text-lg leading-8 text-white/70">{text}</p>

            {points.length > 0 ? (
              <ul className="mt-8 space-y-3">
                {points.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-white/85">
                    <span
                      aria-hidden="true"
                      className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-[0.6875rem] font-bold text-ink"
                    >
                      ✓
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {/* Aperçu d’une fiche client */}
          <div className="relative mt-10 pb-6 pl-6">
          <Image
            src="/images/landing/equipe-reunion.webp"
            alt="Une équipe analyse des indicateurs clients en réunion"
            width={1800}
            height={1202}
            sizes="(min-width: 1024px) 50vw, 0px"
            className="h-[min(38vh,340px)] w-full rounded-panel object-cover object-[55%_40%] ring-1 ring-white/10"
          />
          <div aria-hidden="true" className="absolute bottom-0 left-0 w-64 rotate-[-2deg] rounded-card bg-white p-4 text-ink shadow-float">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-900">
                  AM
                </span>
                <div>
                  <p className="text-sm font-semibold">Atelier Morel</p>
                  <p className="text-xs text-ink-soft">Mensuel · 14 mois</p>
                </div>
              </div>
              <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-800 ring-1 ring-inset ring-red-200">
                Élevé
              </span>
            </div>
            <p className="mt-3 font-display text-3xl font-semibold tracking-display">92 %</p>
            <p className="text-xs text-ink-soft">Risque de départ estimé</p>
            <div className="mt-4 space-y-2.5">
              {[
                ["Échecs de paiement", 78],
                ["Tendance d’usage", 61],
              ].map(([label, value]) => (
                <div key={label as string}>
                  <div className="flex justify-between text-xs">
                    <span>{label}</span>
                    <span className="text-red-700">↑</span>
                  </div>
                  <span className="mt-1 block h-1.5 rounded-full bg-cream-deep">
                    <span className="block h-full rounded-full bg-brand-700" style={{ width: `${value}%` }} />
                  </span>
                </div>
              ))}
            </div>
          </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
