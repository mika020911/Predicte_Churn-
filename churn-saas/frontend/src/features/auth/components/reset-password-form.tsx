"use client";

import { buttonClasses } from "@/shared/ui";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { submitNewPassword } from "../api/auth-api";
import {
  PASSWORD_HELP,
  PASSWORD_MAX_LENGTH,
  passwordRuleError,
} from "../password";

export function ResetPasswordForm() {
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    setToken(searchParams.get("token") ?? "");
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setError(null);

    if (!token) {
      setError("Le lien ne contient pas de jeton de réinitialisation.");
      return;
    }

    if (password !== confirmation) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    const passwordError = passwordRuleError(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    setLoading(true);

    try {
      const result = await submitNewPassword(token, password);
      setMessage(result);
      setPassword("");
      setConfirmation("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Le lien est invalide ou expiré.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell eyebrow="Accès au compte" title="Choisissez un nouveau mot de passe." text="Le lien reçu par email est valable pour une durée limitée.">
      <section className="space-y-5">
        <h2 className="font-display text-[2.25rem] font-semibold leading-tight tracking-display text-ink">
          Choisir un nouveau mot de passe
        </h2>

        {!token && (
          <p role="alert" className="text-red-900">
            Aucun jeton trouvé dans le lien. Demande un nouveau lien de
            réinitialisation.
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-ink">
              Nouveau mot de passe
            </span>
            <input
              type="password"
              required
              minLength={12}
              maxLength={PASSWORD_MAX_LENGTH}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-line-strong bg-white h-12 px-4 text-ink transition-[border-color,box-shadow] hover:border-ink/30 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/15"
              autoComplete="new-password"
            />
            <span className="mt-1 block text-xs text-ink">
              {PASSWORD_HELP}
            </span>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-ink">
              Confirmer le mot de passe
            </span>
            <input
              type="password"
              required
              minLength={12}
              maxLength={PASSWORD_MAX_LENGTH}
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              className="w-full rounded-xl border border-line-strong bg-white h-12 px-4 text-ink transition-[border-color,box-shadow] hover:border-ink/30 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/15"
              autoComplete="new-password"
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
            disabled={loading || !token}
            className={buttonClasses({ size: "lg", className: "w-full" })}
          >
            {loading ? "Mise à jour…" : "Réinitialiser le mot de passe"}
          </button>
        </form>

        {message && (
          <Link href="/auth/login" className="inline-block pt-2 text-sm font-semibold text-brand-700 underline-offset-4 hover:underline">
            Aller à la connexion
          </Link>
        )}
      </section>
    </AuthShell>
  );
}