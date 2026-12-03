import Link from "next/link";
import { Brand } from "@/features/landing/components/brand";
import { IntroLoader } from "@/features/landing/components/intro-loader";
import { LandingHeader } from "@/features/landing/components/landing-header";
import { Marquee } from "@/features/landing/components/marquee";
import { Reveal } from "@/features/landing/components/reveal";
import { StickyStory } from "@/features/landing/components/sticky-story";
import { WordReveal } from "@/features/landing/components/word-reveal";

const features = [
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

export default function HomePage() {
  return (
    <main className="landing relative min-h-screen overflow-x-clip bg-white text-black">
      <IntroLoader />
      <LandingHeader />

      {/* Hero */}
      <section className="relative isolate">
        <div
          aria-hidden="true"
          className="absolute -right-32 -top-20 -z-10 h-96 w-96 rounded-full bg-blue-100/70 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -left-40 top-72 -z-10 h-96 w-96 rounded-full bg-violet-100/70 blur-3xl"
        />

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-2 lg:gap-16">
          <div>
            <p
              className="landing-fade-up mb-6 inline-flex rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800"
              style={{ animationDelay: "0.1s" }}
            >
              L’intelligence client au service de la fidélisation
            </p>

            <h1
              aria-label="Comprenez le risque. Agissez plus tôt."
              className="max-w-2xl text-4xl font-bold leading-tight tracking-tight text-black sm:text-5xl lg:text-6xl"
            >
              <WordReveal text="Comprenez le risque." />
              <br aria-hidden="true" />
              <WordReveal
                text="Agissez plus tôt."
                className="text-blue-800"
                startIndex={3}
              />
            </h1>

            <p
              className="landing-fade-up mt-6 max-w-xl text-lg leading-8 text-black"
              style={{ animationDelay: "0.45s" }}
            >
              ChurnSight aide votre équipe à repérer les clients à risque,
              comprendre les facteurs importants et prioriser les actions de
              fidélisation.
            </p>

            <div
              className="landing-fade-up mt-9 flex flex-col gap-3 sm:flex-row"
              style={{ animationDelay: "0.55s" }}
            >
              <Link
                href="/auth/register"
                className="group inline-flex items-center justify-center rounded-full bg-blue-700 px-7 py-3.5 font-semibold text-white shadow-lg shadow-blue-700/20 transition-colors hover:bg-blue-800 active:translate-y-0.5"
              >
                <span className="inline-block transition-transform duration-200 ease-in-out group-hover:-translate-x-2">
                  Commencer gratuitement
                </span>
                <span
                  aria-hidden="true"
                  className="ml-1 inline-block opacity-0 transition-opacity duration-200 ease-in-out group-hover:opacity-100"
                >
                  →
                </span>
              </Link>

              <Link
                href="/auth/login"
                className="group inline-flex items-center justify-center rounded-full border border-blue-300 bg-white px-7 py-3.5 font-semibold text-black transition-colors hover:bg-blue-50 active:translate-y-0.5"
              >
                <span className="inline-block transition-transform duration-200 ease-in-out group-hover:-translate-x-2">
                  Se connecter
                </span>
                <span
                  aria-hidden="true"
                  className="ml-1 inline-block opacity-0 transition-opacity duration-200 ease-in-out group-hover:opacity-100"
                >
                  →
                </span>
              </Link>
            </div>

            <p
              className="landing-fade-up mt-4 text-sm text-black"
              style={{ animationDelay: "0.6s" }}
            >
              Import CSV · Scores de risque · Explications compréhensibles
            </p>
          </div>

          {/* Visuel fourni par l’utilisatrice */}
          <div
            className="landing-fade-up relative mx-auto w-full max-w-xl"
            style={{ animationDelay: "0.65s" }}
          >
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-blue-200 via-violet-100 to-white blur-xl" />

            <div className="relative overflow-hidden rounded-[2rem] border border-blue-100 bg-white p-3 shadow-2xl">
              <img
                src="/images/login_image.png"
                alt="Illustration de l’analyse ChurnSight"
                width={960}
                height={720}
                className="aspect-[4/3] w-full rounded-[1.5rem] object-cover"
              />

              <div className="absolute bottom-7 left-7 right-7 rounded-2xl border border-white/70 bg-white/95 p-4 shadow-xl backdrop-blur sm:bottom-9 sm:left-9 sm:right-9">
                <p className="text-sm font-semibold text-black">
                  Exemple d’analyse client
                </p>
                <div className="mt-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-bold text-black">Risque de départ</p>
                    <p className="mt-1 text-sm text-black">
                      Score explicable et facteurs associés
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-orange-100 px-3 py-1.5 text-sm font-bold text-orange-900">
                    À surveiller
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bande défilante */}
      <Marquee />

      {/* Fonctionnalités */}
      <section className="border-y border-blue-100 bg-blue-50/50">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <Reveal className="max-w-2xl">
            <p className="font-semibold text-blue-800">Une approche claire</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-black sm:text-4xl">
              De vos données à une meilleure compréhension client
            </h2>
            <p className="mt-4 leading-7 text-black">
              Rassemblez les informations utiles, observez les niveaux de
              risque et comprenez les raisons affichées par le modèle.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {features.map((feature, index) => (
              <Reveal
                key={feature.number}
                delay={100 + index * 100}
                className="h-full"
              >
                <article className="h-full rounded-3xl border border-blue-100 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-700 font-bold text-white">
                    {feature.number}
                  </span>
                  <h3 className="mt-6 text-xl font-bold text-black">
                    {feature.title}
                  </h3>
                  <p className="mt-3 leading-7 text-black">
                    {feature.description}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Parcours en 3 étapes */}
      <StickyStory features={features} />

      {/* Appel à l’action */}
      <section className="px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-5xl rounded-[2rem] bg-blue-800 px-6 py-12 text-center text-white sm:px-12 sm:py-16">
          <h2 className="text-3xl font-bold sm:text-4xl">
            Prêt à mieux comprendre vos clients ?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl leading-7 text-white">
            Créez votre espace ChurnSight et commencez par importer vos données
            clients.
          </p>
          <Link
            href="/auth/register"
            className="group mt-8 inline-flex rounded-full bg-white px-7 py-3.5 font-semibold text-blue-900 transition-colors hover:bg-blue-50 active:translate-y-0.5"
          >
            <span className="inline-block transition-transform duration-200 ease-in-out group-hover:-translate-x-2">
              Créer mon espace
            </span>
            <span
              aria-hidden="true"
              className="ml-1 inline-block opacity-0 transition-opacity duration-200 ease-in-out group-hover:opacity-100"
            >
              →
            </span>
          </Link>
        </div>
      </section>

      {/* Pied de page */}
      <footer className="border-t border-blue-100 px-5 py-7 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <Brand size="lg" />

          <p className="text-sm text-black">
            Prédiction et compréhension du risque client.
          </p>

          <Link
            href="/auth/login"
            className="text-sm font-semibold text-blue-800 underline underline-offset-4"
          >
            Se connecter
          </Link>
        </div>
      </footer>
    </main>
  );
}
