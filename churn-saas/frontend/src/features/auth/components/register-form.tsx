"use client";

import { buttonClasses } from "@/shared/ui";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AuthShell } from "./auth-shell";
import { useAuth } from "@/features/auth/context/auth-context";
import {
  PASSWORD_HELP,
  PASSWORD_MAX_LENGTH,
  passwordRuleError,
} from "@/features/auth/password";

export function RegisterForm() {
  const { register } = useAuth();

  const [fullName, setFullName] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const passwordError = passwordRuleError(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    setLoading(true);

    try {
      await register({
        full_name: fullName.trim(),
        organization_name: organizationName.trim(),
        email: email.trim(),
        password,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de créer le compte.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Bienvenue sur ChurnSight"
      title="Donnez à votre équipe les moyens d’agir plus tôt."
      text="Créez votre espace organisation pour importer vos données et explorer les risques de départ de vos clients."
      points={["Import CSV ou Excel avec association des colonnes", "Score et facteurs explicatifs pour chaque client", "Invitations d’équipe avec rôles"]}
    >

            <div className="mb-7">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
                Créez votre espace
              </p>
              <h2 className="font-display text-[2.25rem] font-semibold leading-tight tracking-display text-ink sm:text-[2.75rem]">
                Créer un compte
              </h2>
              <p className="mt-3 leading-6 text-ink-soft">
                Inscrivez votre organisation pour commencer.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-300 bg-red-50 p-4 text-red-900"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">
                  Nom complet
                </span>
                <input
                  type="text"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Ex. Amina Randria"
                  className="w-full rounded-xl border border-line-strong bg-white px-4 py-3 text-ink placeholder:text-ink-soft/70 transition-[border-color,box-shadow] hover:border-ink/30 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/15"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">
                  Nom de l’organisation
                </span>
                <input
                  type="text"
                  required
                  autoComplete="organization"
                  value={organizationName}
                  onChange={(event) => setOrganizationName(event.target.value)}
                  placeholder="Ex. Acme"
                  className="w-full rounded-xl border border-line-strong bg-white px-4 py-3 text-ink placeholder:text-ink-soft/70 transition-[border-color,box-shadow] hover:border-ink/30 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/15"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">
                  Adresse email
                </span>
                <div className="relative">
                  <img
                    src="/icons/email.png"
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 object-contain"
                  />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="nom@entreprise.com"
                    className="w-full rounded-xl border border-line-strong bg-white py-3 pl-12 pr-4 text-ink placeholder:text-ink-soft/70 transition-[border-color,box-shadow] hover:border-ink/30 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/15"
                  />
                </div>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">
                  Mot de passe
                </span>
                <input
                  type="password"
                  required
                  minLength={12}
                  maxLength={PASSWORD_MAX_LENGTH}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Au moins 12 caractères"
                  className="w-full rounded-xl border border-line-strong bg-white px-4 py-3 text-ink placeholder:text-ink-soft/70 transition-[border-color,box-shadow] hover:border-ink/30 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/15"
                />
                <span className="mt-1 block text-xs text-ink">
                  {PASSWORD_HELP}
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className={buttonClasses({ size: "lg", className: "w-full" })}
              >
                {loading ? "Création en cours…" : "Créer mon compte"}
              </button>
            </form>

            <p className="mt-7 text-center text-ink">
              Vous avez déjà un compte ?{" "}
              <Link
                href="/auth/login"
                className="font-semibold text-brand-700 underline-offset-4 hover:underline"
              >
                Se connecter
              </Link>
            </p>
          </AuthShell>
  );
}