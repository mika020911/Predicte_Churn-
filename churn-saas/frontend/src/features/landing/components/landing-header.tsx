"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Brand } from "@/shared/layout/brand";
import { ButtonLink } from "@/shared/ui";

const anchors = [
  { href: "#fonctionnalites", label: "Fonctionnalités" },
  { href: "#parcours", label: "Comment ça marche" },
  { href: "#securite", label: "Sécurité" },
];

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
      className={`sticky top-0 z-30 border-b transition-[background-color,border-color] duration-[250ms] ${
        scrolled
          ? "border-line bg-cream/85 backdrop-blur-md"
          : "border-transparent bg-cream"
      }`}
    >
      <nav
        aria-label="Navigation du site"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 sm:h-[4.5rem] sm:px-8"
      >
        <Brand />

        <ul className="hidden items-center gap-8 text-[0.9375rem] font-medium text-ink-soft lg:flex">
          {anchors.map((anchor) => (
            <li key={anchor.href}>
              <a href={anchor.href} className="landing-link transition-colors hover:text-ink">
                {anchor.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/auth/login"
            className="hidden rounded-full px-4 py-2 text-[0.9375rem] font-semibold text-ink transition-colors hover:bg-ink/5 sm:inline-flex"
          >
            Se connecter
          </Link>
          <ButtonLink href="/auth/register" variant="dark" size="sm" className="sm:h-10 sm:px-5">
            Créer un compte
          </ButtonLink>
        </div>
      </nav>
    </header>
  );
}
