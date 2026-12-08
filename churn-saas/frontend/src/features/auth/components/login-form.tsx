"use client";

import { buttonClasses } from "@/shared/ui";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AuthShell } from "./auth-shell";
import { useAuth } from "@/features/auth/context/auth-context";

export function LoginForm() {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login({ email: email.trim(), password });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Impossible de se connecter.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Analyse intelligente du churn"
      title="Anticipez les départs. Renforcez vos relations clients."
      text="Identifiez les clients à risque et comprenez les facteurs qui influencent leurs prédictions."
    >

            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
                Bienvenue sur ChurnSight
              </p>
              <h2 className="font-display text-[2.25rem] font-semibold leading-tight tracking-display text-ink sm:text-[2.75rem]">
                Connectez-vous
              </h2>
              <p className="mt-3 leading-6 text-ink-soft">
                Accédez à votre espace d’analyse du risque client.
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

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-ink"
                >
                  Adresse email
                </label>

                <div className="relative">
                  <img
                    src="/icons/email.png"
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 object-contain"
                  />

                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="nom@entreprise.com"
                    className="w-full rounded-xl border border-line-strong bg-white h-12 pl-12 pr-4 text-ink transition placeholder:text-ink-soft/70 hover:border-ink/30 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/15"
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-4">
                  <label
                    htmlFor="password"
                    className="text-sm font-semibold text-ink"
                  >
                    Mot de passe
                  </label>

                  <Link
                    href="/auth/forgot-password"
                    className="text-sm font-semibold text-brand-700 underline-offset-4 hover:underline"
                  >
                    Mot de passe oublié ?
                  </Link>
                </div>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Saisissez votre mot de passe"
                    className="w-full rounded-xl border border-line-strong bg-white h-12 pl-4 pr-12 text-ink transition placeholder:text-ink-soft/70 hover:border-ink/30 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/15"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={
                      showPassword
                        ? "Masquer le mot de passe"
                        : "Afficher le mot de passe"
                    }
                    aria-pressed={showPassword}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 focus:outline-none focus:ring-2 focus:ring-brand-700"
                  >
                    <img
                      src="/icons/oeil.png"
                      alt=""
                      aria-hidden="true"
                      className="h-6 w-6 object-contain"
                    />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={buttonClasses({ size: "lg", className: "w-full" })}
              >
                {loading ? "Connexion en cours…" : "Se connecter"}
              </button>
            </form>

            <p className="mt-8 text-center text-ink-soft">
              Vous n’avez pas encore de compte ?{" "}
              <Link
                href="/auth/register"
                className="font-semibold text-brand-700 underline-offset-4 hover:underline"
              >
                Créer un compte
              </Link>
            </p>

            <p className="mt-10 text-center text-xs text-ink-soft">
              En vous connectant, vous accédez aux données de votre organisation.
            </p>
          </AuthShell>
  );
}