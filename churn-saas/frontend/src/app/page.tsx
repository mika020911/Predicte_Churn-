import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Brand } from "@/shared/layout/brand";
import { ButtonArrow, ButtonLink, Eyebrow, cn } from "@/shared/ui";
import { ActionsMock } from "@/features/landing/components/actions-mock";
import { IntroLoader } from "@/features/landing/components/intro-loader";
import { LandingHeader } from "@/features/landing/components/landing-header";
import { Marquee } from "@/features/landing/components/marquee";
import { Reveal } from "@/features/landing/components/reveal";
import {
  FactorsMock,
  ImportMock,
  RiskListMock,
  StickyStory,
} from "@/features/landing/components/sticky-story";
import { WordReveal } from "@/features/landing/components/word-reveal";

const steps = [
  {
    number: "01",
    title: "Repérer les clients à risque",
    description:
      "Consultez les scores de risque pour repérer les clients qui pourraient bientôt partir.",
  },
  {
    number: "02",
    title: "Comprendre chaque prédiction",
    description:
      "Découvrez les principaux facteurs associés au risque de départ de chaque client.",
  },
  {
    number: "03",
    title: "Importer vos données simplement",
    description:
      "Importez un fichier CSV, associez ses colonnes et consultez le rapport d’import.",
  },
];

const facts = [
  { value: "9", label: "signaux analysés pour chaque score client" },
  { value: "3", label: "zones de risque, avec des seuils réglables" },
  { value: "CSV · XLSX", label: "imports avec association des colonnes" },
  { value: "API", label: "d’ingestion sécurisée par clé d’organisation" },
];

const security = [
  {
    title: "Données isolées par organisation",
    text: "Chaque espace ne voit que ses propres clients, imports et actions.",
  },
  {
    title: "Rôles et permissions",
    text: "Administrateur, analyste ou lecture seule : chacun accède à ce dont il a besoin.",
  },
  {
    title: "Scores explicables",
    text: "Chaque prédiction affiche les facteurs qui l’influencent, sans boîte noire.",
  },
];

function Check({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={cn("h-4 w-4 shrink-0", className)}
    >
      <path
        d="M3.5 8.5l3 3 6-7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BentoCard({
  eyebrow,
  title,
  text,
  tone = "light",
  className,
  children,
}: {
  eyebrow: string;
  title: string;
  text: string;
  tone?: "light" | "tint" | "dark";
  className?: string;
  children?: ReactNode;
}) {
  const dark = tone === "dark";
  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-panel border transition-shadow duration-300 hover:shadow-lift",
        tone === "light" && "border-line bg-white",
        tone === "tint" && "border-brand-100 bg-brand-50",
        dark && "border-ink bg-ink text-white",
        className,
      )}
    >
      <div className="p-7 sm:p-9">
        <Eyebrow tone={dark ? "inverse" : "brand"}>{eyebrow}</Eyebrow>
        <h3
          className={cn(
            "mt-3 max-w-md font-display text-2xl font-semibold tracking-tight sm:text-[1.75rem] sm:leading-tight",
            dark ? "text-white" : "text-ink",
          )}
        >
          {title}
        </h3>
        <p
          className={cn(
            "mt-3 max-w-md leading-7",
            dark ? "text-white/70" : "text-ink-soft",
          )}
        >
          {text}
        </p>
      </div>
      {children ? (
        <div className="mt-auto px-4 pb-4 sm:px-6 sm:pb-6">
          <div className="overflow-hidden rounded-card border border-line bg-white">
            {children}
          </div>
        </div>
      ) : null}
    </article>
  );
}

export default function HomePage() {
  return (
    <main className="landing relative min-h-screen overflow-x-clip bg-cream text-ink">
      <IntroLoader />
      <LandingHeader />

      {/* Hero */}
      <section className="relative isolate">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 h-[38rem] opacity-60 [background-image:radial-gradient(rgb(var(--line-strong))_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent)]"
        />

        <div className="mx-auto max-w-7xl px-5 pb-8 pt-14 sm:px-8 sm:pt-20 lg:pt-24">
          <div className="mx-auto max-w-4xl text-center">
            <p
              className="landing-fade-up inline-flex items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-4 text-sm font-medium text-ink-soft shadow-card"
              style={{ animationDelay: "0.1s" }}
            >
              <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-brand-900">
                Nouveau
              </span>
              Scores explicables pour chaque client
            </p>

            <h1
              aria-label="Comprenez le risque. Agissez plus tôt."
              className="mt-7 font-display text-[2.75rem] font-semibold leading-[1.02] tracking-display text-ink sm:text-6xl lg:text-[5.25rem]"
            >
              <WordReveal text="Comprenez le risque." />
              <br aria-hidden="true" />
              <WordReveal
                text="Agissez plus tôt."
                className="text-brand-700"
                startIndex={3}
              />
            </h1>

            <p
              className="landing-fade-up mx-auto mt-7 max-w-2xl text-lg leading-8 text-ink-soft sm:text-xl"
              style={{ animationDelay: "0.45s" }}
            >
              ChurnSight aide votre équipe à repérer les clients à risque,
              comprendre les facteurs importants et prioriser les actions de
              fidélisation.
            </p>

            <div
              className="landing-fade-up mt-10 flex flex-col justify-center gap-3 sm:flex-row"
              style={{ animationDelay: "0.55s" }}
            >
              <ButtonLink href="/auth/register" size="lg">
                Commencer gratuitement
                <ButtonArrow />
              </ButtonLink>
              <ButtonLink href="/auth/login" variant="secondary" size="lg">
                Se connecter
              </ButtonLink>
            </div>

            <ul
              className="landing-fade-up mt-7 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-ink-soft"
              style={{ animationDelay: "0.6s" }}
            >
              {["Import CSV ou Excel", "Scores de risque", "Explications compréhensibles"].map(
                (item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check className="text-brand-600" />
                    {item}
                  </li>
                ),
              )}
            </ul>
          </div>

          {/* Capture du produit */}
          <div
            className="landing-fade-up relative mx-auto mt-16 max-w-6xl sm:mt-20"
            style={{ animationDelay: "0.7s" }}
          >
            <div
              aria-hidden="true"
              className="absolute -inset-x-10 -bottom-10 top-16 -z-10 rounded-[3rem] bg-gradient-to-b from-brand-200/60 to-transparent blur-3xl"
            />
            <div className="overflow-hidden rounded-panel border border-line bg-white p-2 shadow-float sm:p-3">
              <div className="flex items-center gap-1.5 px-2 pb-2 sm:px-3 sm:pb-3" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
                <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
                <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
                <span className="ml-3 hidden h-6 flex-1 rounded-full bg-cream sm:block" />
              </div>
              <Image
                src="/images/landing/dashboard.webp"
                alt="Tableau de bord ChurnSight : indicateurs, répartition du risque et clients les plus à risque"
                width={2160}
                height={1350}
                priority
                sizes="(min-width: 1280px) 1152px, 100vw"
                className="w-full rounded-[1.1rem] border border-line"
              />
            </div>

            <div className="absolute -bottom-6 left-4 hidden w-72 rounded-card border border-line bg-white p-4 shadow-lift sm:block lg:-left-8">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-ink">Client C00053</p>
                <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-800 ring-1 ring-inset ring-red-200">
                  Élevé
                </span>
              </div>
              <p className="mt-2 font-display text-3xl font-semibold tracking-display text-ink">
                92 %
              </p>
              <p className="mt-1 text-xs text-ink-soft">
                Facteur principal : dernière activité
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bande défilante */}
      <div className="mt-10 sm:mt-14">
        <Marquee />
      </div>

      {/* Chiffres clés du produit */}
      <section aria-label="ChurnSight en chiffres" className="border-y border-line bg-white">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-px bg-line lg:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label} className="bg-white px-5 py-10 sm:px-8 sm:py-12">
              <dt className="sr-only">{fact.label}</dt>
              <dd>
                <p className="font-display text-3xl font-semibold tracking-display text-ink sm:text-[2.75rem] sm:leading-none">
                  {fact.value}
                </p>
                <p className="mt-3 max-w-[16rem] text-sm leading-6 text-ink-soft">
                  {fact.label}
                </p>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Fonctionnalités */}
      <section id="fonctionnalites" className="scroll-mt-20">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
          <Reveal className="max-w-3xl">
            <Eyebrow>Fonctionnalités</Eyebrow>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-display text-ink sm:text-5xl">
              De vos données à une meilleure compréhension client
            </h2>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-ink-soft">
              Rassemblez les informations utiles, observez les niveaux de
              risque et comprenez les raisons affichées par le modèle.
            </p>
          </Reveal>

          <div className="mt-14 grid gap-5 lg:grid-cols-6">
            <Reveal className="lg:col-span-4" delay={50}>
              <BentoCard
                eyebrow="Scores de risque"
                title="Voyez d’un coup d’œil qui risque de partir."
                text="Chaque client reçoit un score et une zone de risque, triés pour aller droit à l’essentiel."
              >
                <div className="lg:h-80">
                  <RiskListMock />
                </div>
              </BentoCard>
            </Reveal>

            <Reveal className="lg:col-span-2" delay={120}>
              <BentoCard
                tone="dark"
                eyebrow="Explications SHAP"
                title="Un score, et surtout ses raisons."
                text="Paiements, usage, support, ancienneté : les facteurs qui pèsent le plus sont affichés pour chaque client."
              >
                <div className="lg:h-80">
                  <FactorsMock />
                </div>
              </BentoCard>
            </Reveal>

            <Reveal className="lg:col-span-3" delay={50}>
              <BentoCard
                tone="tint"
                eyebrow="Rétention"
                title="Passez de l’alerte à l’action."
                text="Planifiez des actions, assignez un responsable et suivez leur avancement client par client."
              >
                <div className="lg:h-72">
                  <ActionsMock />
                </div>
              </BentoCard>
            </Reveal>

            <Reveal className="lg:col-span-3" delay={120}>
              <BentoCard
                eyebrow="Import"
                title="Vos fichiers, tels qu’ils sont."
                text="Importez un CSV ou un Excel, associez ses colonnes une fois, puis consultez un rapport ligne par ligne."
              >
                <div className="lg:h-72">
                  <ImportMock />
                </div>
              </BentoCard>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Parcours en 3 étapes */}
      <StickyStory features={steps} />

      {/* Sécurité */}
      <section id="securite" className="relative isolate scroll-mt-20 overflow-hidden bg-ink text-white">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
          <div
            aria-hidden="true"
            className="absolute -right-40 -top-40 -z-10 h-[30rem] w-[30rem] rounded-full bg-brand-600/30 blur-3xl"
          />
          <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <Reveal className="max-w-3xl">
            <Eyebrow tone="inverse">Confiance</Eyebrow>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-display sm:text-5xl">
              Vos données restent dans votre organisation.
            </h2>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-white/70">
              ChurnSight est pensé pour les équipes : accès cloisonnés, rôles
              clairs et prédictions que chacun peut comprendre.
            </p>
          </Reveal>

          <Reveal delay={120}>
            <Image
              src="/images/landing/equipe-reunion.webp"
              alt="Une équipe passe en revue des indicateurs clients sur grand écran"
              width={1800}
              height={1202}
              sizes="(min-width: 1024px) 560px, 100vw"
              className="aspect-[4/3] w-full rounded-panel object-cover object-[55%_center] ring-1 ring-white/10"
            />
          </Reveal>
          </div>

          <ul className="mt-14 grid gap-px overflow-hidden rounded-panel border border-white/10 bg-white/10 md:grid-cols-3">
            {security.map((item, index) => (
              <li key={item.title} className="bg-ink p-7 sm:p-9">
                <span className="font-display text-sm font-semibold text-accent">
                  0{index + 1}
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold">{item.title}</h3>
                <p className="mt-3 leading-7 text-white/70">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Appel à l’action */}
      <section className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[2.25rem] bg-brand-700 px-6 py-14 text-center text-white sm:px-12 sm:py-20">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 opacity-[0.12] [background-image:linear-gradient(rgb(255_255_255)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
          />
          <h2 className="mx-auto max-w-3xl font-display text-4xl font-semibold tracking-display sm:text-[3.5rem] sm:leading-[1.05]">
            Prêt à mieux comprendre vos clients ?
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-8 text-white/80">
            Créez votre espace ChurnSight et commencez par importer vos données
            clients.
          </p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href="/auth/register" variant="inverse" size="lg">
              Créer mon espace
              <ButtonArrow />
            </ButtonLink>
            <ButtonLink href="/auth/login" variant="inverse-outline" size="lg">
              J’ai déjà un compte
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* Pied de page */}
      <footer className="border-t border-line bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <Brand size="lg" />
            <p className="mt-4 max-w-xs text-sm leading-6 text-ink-soft">
              Prédiction et compréhension du risque client, pour les équipes
              qui veulent agir avant le départ.
            </p>
          </div>

          <nav aria-label="Produit">
            <p className="text-sm font-semibold text-ink">Produit</p>
            <ul className="mt-4 space-y-3 text-sm text-ink-soft">
              <li><a href="#fonctionnalites" className="hover:text-ink">Fonctionnalités</a></li>
              <li><a href="#parcours" className="hover:text-ink">Comment ça marche</a></li>
              <li><a href="#securite" className="hover:text-ink">Sécurité</a></li>
            </ul>
          </nav>

          <nav aria-label="Compte">
            <p className="text-sm font-semibold text-ink">Compte</p>
            <ul className="mt-4 space-y-3 text-sm text-ink-soft">
              <li><Link href="/auth/login" className="hover:text-ink">Se connecter</Link></li>
              <li><Link href="/auth/register" className="hover:text-ink">Créer un compte</Link></li>
              <li><Link href="/auth/forgot-password" className="hover:text-ink">Mot de passe oublié</Link></li>
            </ul>
          </nav>
        </div>
        <div className="border-t border-line">
          <p className="mx-auto max-w-7xl px-5 py-6 text-xs text-ink-soft sm:px-8">
            © {new Date().getFullYear()} ChurnSight
          </p>
        </div>
      </footer>
    </main>
  );
}
