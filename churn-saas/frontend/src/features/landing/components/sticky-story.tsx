"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type StoryFeature = {
  number: string;
  title: string;
  description: string;
};

type StickyStoryProps = {
  features: StoryFeature[];
};

const riskRows = [
  { name: "Atelier Morel", score: 92, tone: "high" },
  { name: "Nova Conseil", score: 81, tone: "high" },
  { name: "Lumen Studio", score: 58, tone: "medium" },
  { name: "Brasserie Kerr", score: 24, tone: "low" },
] as const;

const toneClasses = {
  high: { badge: "bg-red-50 text-red-800", bar: "bg-red-500", label: "Élevé" },
  medium: {
    badge: "bg-orange-50 text-orange-800",
    bar: "bg-orange-400",
    label: "Moyen",
  },
  low: { badge: "bg-green-50 text-green-800", bar: "bg-green-500", label: "Faible" },
} as const;

const factorRows = [
  { label: "Échecs de paiement (90 j)", value: 78, up: true },
  { label: "Tendance d’usage (30 j)", value: 61, up: true },
  { label: "Tickets support (30 j)", value: 34, up: true },
  { label: "Ancienneté", value: 22, up: false },
] as const;

function MockFrame({
  caption,
  children,
}: {
  caption: string;
  children: ReactNode;
}) {
  return (
    <div className="flex h-full w-full flex-col bg-gradient-to-br from-blue-50 via-white to-violet-50 p-5 sm:p-8">
      <div className="flex items-center gap-1.5" aria-hidden="true">
        <span className="h-2.5 w-2.5 rounded-full bg-blue-200" />
        <span className="h-2.5 w-2.5 rounded-full bg-blue-200" />
        <span className="h-2.5 w-2.5 rounded-full bg-blue-200" />
        <span className="ml-3 text-xs font-semibold uppercase tracking-wider text-blue-900">
          {caption}
        </span>
      </div>
      <div className="mt-5 flex flex-1 flex-col justify-center">{children}</div>
    </div>
  );
}

function RiskListMock() {
  return (
    <MockFrame caption="Clients à surveiller">
      <ul className="space-y-3">
        {riskRows.map((row) => {
          const tone = toneClasses[row.tone];
          return (
            <li
              key={row.name}
              className="flex items-center gap-4 rounded-2xl border border-blue-100 bg-white px-4 py-3 shadow-sm"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-900">
                {row.name
                  .split(" ")
                  .map((word) => word[0])
                  .join("")}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-black">
                  {row.name}
                </span>
                <span className="mt-1.5 block h-1.5 rounded-full bg-blue-50">
                  <span
                    className={`block h-full rounded-full ${tone.bar}`}
                    style={{ width: `${row.score}%` }}
                  />
                </span>
              </span>
              <span className="text-sm font-bold text-black">{row.score} %</span>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone.badge}`}
              >
                {tone.label}
              </span>
            </li>
          );
        })}
      </ul>
    </MockFrame>
  );
}

function FactorsMock() {
  return (
    <MockFrame caption="Pourquoi ce score ?">
      <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
        <div className="flex items-baseline justify-between">
          <p className="text-sm font-semibold text-black">Atelier Morel</p>
          <p className="text-2xl font-bold text-red-700">92 %</p>
        </div>
        <ul className="mt-5 space-y-4">
          {factorRows.map((factor) => (
            <li key={factor.label}>
              <div className="flex justify-between gap-3 text-xs font-medium text-black">
                <span className="truncate">{factor.label}</span>
                <span
                  className={`shrink-0 ${factor.up ? "text-red-700" : "text-green-700"}`}
                >
                  {factor.up ? "↑" : "↓"}
                  <span className="hidden sm:inline">
                    {factor.up ? " augmente le risque" : " réduit le risque"}
                  </span>
                  <span className="sr-only sm:hidden">
                    {factor.up ? " augmente le risque" : " réduit le risque"}
                  </span>
                </span>
              </div>
              <span className="mt-1.5 block h-2 rounded-full bg-blue-50">
                <span
                  className={`block h-full rounded-full ${
                    factor.up ? "bg-blue-800" : "bg-green-500"
                  }`}
                  style={{ width: `${factor.value}%` }}
                />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </MockFrame>
  );
}

function ImportMock() {
  return (
    <MockFrame caption="Import de fichier">
      <div className="space-y-4">
        <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-blue-200 bg-white px-6 py-7 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-lg font-bold text-blue-800">
            ↑
          </span>
          <p className="mt-3 text-sm font-semibold text-black">clients_novembre.csv</p>
          <p className="mt-1 text-xs text-blue-900">CSV ou Excel · colonnes associées automatiquement</p>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          {[
            { value: "1 248", label: "lignes" },
            { value: "99 %", label: "importées" },
            { value: "3", label: "à vérifier" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-blue-100 bg-white px-3 py-3 shadow-sm"
            >
              <p className="text-lg font-bold text-black">{stat.value}</p>
              <p className="text-xs text-blue-900">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </MockFrame>
  );
}

const stepVisuals = [RiskListMock, FactorsMock, ImportMock];

function StepVisual({ index, title }: { index: number; title: string }) {
  const Visual = stepVisuals[index % stepVisuals.length];
  const number = String(index + 1).padStart(2, "0");

  return (
    <div
      role="img"
      aria-label={`Illustration de l’étape ${number} : ${title}`}
      className="h-full w-full"
    >
      <Visual />
    </div>
  );
}

export function StickyStory({ features }: StickyStoryProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const blocks = Array.from(
      list.querySelectorAll<HTMLElement>("[data-story-step]")
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const index = Number(
            (entry.target as HTMLElement).dataset.storyStep
          );
          if (!Number.isNaN(index)) setActive(index);
        });
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );

    blocks.forEach((block) => observer.observe(block));

    return () => observer.disconnect();
  }, []);

  return (
    <section className="border-b border-blue-100 bg-white">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <h2 className="text-3xl font-bold tracking-tight text-black sm:text-4xl">
          ChurnSight en 3 étapes
        </h2>

        <div className="mt-10 lg:grid lg:grid-cols-2 lg:gap-20">
          <div ref={listRef}>
            {features.map((feature, index) => (
              <article
                key={feature.number}
                data-story-step={index}
                className={`flex flex-col justify-center py-10 transition-opacity duration-300 lg:min-h-[80vh] lg:py-24 ${
                  active === index ? "lg:opacity-100" : "lg:opacity-50"
                }`}
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-700 font-bold text-white">
                  {feature.number}
                </span>
                <h3 className="mt-6 text-2xl font-bold tracking-tight text-black sm:text-3xl">
                  {feature.title}
                </h3>
                <p className="mt-4 max-w-xl leading-7 text-black">
                  {feature.description}
                </p>

                <div className="mt-8 overflow-hidden rounded-[2rem] border border-blue-100 shadow-xl lg:hidden">
                  <StepVisual index={index} title={feature.title} />
                </div>
              </article>
            ))}
          </div>

          <div className="hidden lg:block">
            <div
              className="sticky"
              style={{ top: "calc(50vh - 240px)", height: "480px" }}
            >
              <div className="relative h-[480px] overflow-hidden rounded-[2rem] border border-blue-100 bg-white shadow-2xl">
                {features.map((feature, index) => (
                  <div
                    key={feature.number}
                    className={`absolute inset-0 transition-opacity duration-300 ${
                      active === index ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    <StepVisual index={index} title={feature.title} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
