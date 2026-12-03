"use client";

import { useEffect, useState } from "react";
import { WordReveal } from "./word-reveal";

let introPlayed = false;

export function IntroLoader() {
  const [play] = useState(() =>
    typeof window === "undefined" ? true : !introPlayed
  );

  useEffect(() => {
    introPlayed = true;
  }, []);

  if (!play) return null;

  return (
    <div
      aria-hidden="true"
      className="landing-intro pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-white"
    >
      <p className="text-4xl font-bold tracking-tight sm:text-5xl">
        <WordReveal text="Churn" className="text-black" baseDelay={0} />
        <WordReveal text="Sight" className="text-blue-800" baseDelay={100} />
      </p>
    </div>
  );
}
