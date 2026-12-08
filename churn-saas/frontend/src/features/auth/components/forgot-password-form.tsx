"use client";

import { buttonClasses } from "@/shared/ui";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { requestPasswordReset } from "../api/auth-api";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setError(null);
    setLoading(true);

    try {
      const result = await requestPasswordReset(email.trim());
      setMessage(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell eyebrow="Accès au compte" title="Retrouvez l’accès à votre espace." text="Recevez un lien sécurisé pour choisir un nouveau mot de passe.">
      <section className="space-y-5">
        <h2 className="font-display text-[2.25rem] font-semibold leading-tight tracking-display text-ink">
          Mot de passe oublié
        </h2>

        <p className="text-ink-soft">
          Saisissez l’adresse email associée à votre compte. Si un compte existe,
          un lien de réinitialisation sera envoyé.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-ink">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-line-strong bg-white h-12 px-4 text-ink transition-[border-color,box-shadow] hover:border-ink/30 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/15"
              autoComplete="email"
            />
          </label>

          {message && (
            <p role="status" className="rounded-md bg-emerald-50 p-3 text-emerald-900">
              {message}
            </p>
          )}

          {error && (
            <p role="alert" className="rounded-md bg-red-50 p-3 text-red-900">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={buttonClasses({ size: "lg", className: "w-full" })}
          >
            {loading ? "Envoi en cours…" : "Envoyer le lien"}
          </button>
        </form>

        <Link href="/auth/login" className="inline-block pt-2 text-sm font-semibold text-brand-700 underline-offset-4 hover:underline">
          Retour à la connexion
        </Link>
      </section>
    </AuthShell>
  );
}