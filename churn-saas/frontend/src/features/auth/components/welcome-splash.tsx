"use client";

import { useCallback, useEffect, useRef } from "react";
import { Brand } from "@/shared/layout/brand";

type WelcomeSplashProps = {
  name: string;
  onDone: () => void;
};

export function WelcomeSplash({ name, onDone }: WelcomeSplashProps) {
  const onDoneRef = useRef(onDone);
  const finished = useRef(false);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onDoneRef.current();
  }, []);

  useEffect(() => {
    const fallback = window.setTimeout(finish, 1500);
    return () => window.clearTimeout(fallback);
  }, [finish]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="welcome-splash fixed inset-0 z-[60] flex items-center justify-center bg-white"
      onAnimationEnd={(event) => {
        if (
          event.target === event.currentTarget &&
          event.animationName === "welcome-splash-fade"
        ) {
          finish();
        }
      }}
    >
      <span className="sr-only">
        Connexion réussie, ouverture de votre espace
      </span>

      <div
        aria-hidden="true"
        className="pointer-events-none flex flex-col items-center px-6 text-center"
      >
        <Brand size="splash" reveal />
        <span className="welcome-splash-rule mt-4 h-0.5 w-24 rounded-full bg-brand-700" />
        {name ? (
          <p className="welcome-splash-welcome mt-5 text-base font-medium text-brand-900">
            Bienvenue, {name}
          </p>
        ) : null}
      </div>
    </div>
  );
}
