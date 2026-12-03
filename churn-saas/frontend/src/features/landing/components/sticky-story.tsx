"use client";

import { useEffect, useRef, useState } from "react";

type StoryFeature = {
  number: string;
  title: string;
  description: string;
};

type StickyStoryProps = {
  features: StoryFeature[];
};

function StepVisual({
  index,
  title,
  className = "",
}: {
  index: number;
  title: string;
  className?: string;
}) {
  const [missing, setMissing] = useState(false);
  const number = String(index + 1).padStart(2, "0");

  if (missing) {
    return (
      <div
        className={`flex items-center justify-center bg-blue-50 ${className}`}
      >
        <span className="text-6xl font-bold text-blue-800">{number}</span>
      </div>
    );
  }

  return (
    <img
      src={`/images/landing/step-${index + 1}.webp`}
      alt={`Illustration de l’étape ${number} : ${title}`}
      width={960}
      height={720}
      loading="lazy"
      onError={() => setMissing(true)}
      className={`h-full w-full object-cover ${className}`}
    />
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

                <div className="mt-8 h-64 overflow-hidden rounded-[2rem] border border-blue-100 shadow-xl lg:hidden">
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
