"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Brand } from "@/shared/layout/brand";

export function LandingHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-30 border-b border-blue-100 transition-[background-color,box-shadow] duration-[250ms] ${
        scrolled ? "bg-white/90 shadow-sm backdrop-blur" : "bg-white"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        <Brand />

        <div className="flex items-center gap-3 sm:gap-5">
          <Link
            href="/auth/login"
            className="landing-link hidden font-semibold text-black hover:text-blue-800 sm:inline"
          >
            Se connecter
          </Link>

          <Link
            href="/auth/register"
            className="group inline-flex items-center rounded-full bg-blue-700 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-blue-800 active:translate-y-0.5"
          >
            <span className="inline-block transition-transform duration-200 ease-in-out group-hover:-translate-x-2">
              Créer un compte
            </span>
            <span
              aria-hidden="true"
              className="ml-1 inline-block opacity-0 transition-opacity duration-200 ease-in-out group-hover:opacity-100"
            >
              →
            </span>
          </Link>
        </div>
      </nav>
    </header>
  );
}
