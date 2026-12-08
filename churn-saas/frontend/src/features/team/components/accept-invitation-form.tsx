"use client";

import { buttonClasses } from "@/shared/ui";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useAuth } from "@/features/auth/context/auth-context";
import {
  PASSWORD_HELP,
  PASSWORD_MAX_LENGTH,
  passwordRuleError,
} from "@/features/auth/password";
import { previewInvitation } from "../api/team-api";
import type { InvitationPreview } from "../types";

const ROLE_LABELS: Record<string, string> = {
  admin: "Administrateur",
  analyst: "Analyste",
  viewer: "Lecture seule",
};

export function AcceptInvitationForm() {
  const { acceptInvitation } = useAuth();

  const [token, setToken] = useState("");
  const [preview, setPreview] = useState<InvitationPreview | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  // Le Strict Mode rejoue l'effet en dev : on mémorise le jeton lu avant que
  // replaceState ne le retire de l'URL.
  const invitationTokenRef = useRef<string | null>(null);

  useEffect(() => {
    if (invitationTokenRef.current === null) {
      const searchParams = new URLSearchParams(window.location.search);
      invitationTokenRef.current = searchParams.get("token") ?? "";

      // Retire le jeton de la barre d'adresse et de l'historique du navigateur.
      window.history.replaceState({}, "", window.location.pathname);
    }

    const invitationToken = invitationTokenRef.current;

    setToken(invitationToken);

    if (!invitationToken) {
      setPreviewError("Le lien ne contient pas de jeton d’invitation.");
      return;
    }

    let cancelled = false;
    previewInvitation(invitationToken)
      .then((data) => {
        if (!cancelled) {
          setPreview(data);
          setFullName("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setPreviewError(
            err instanceof Error
              ? err.message
              : "L’invitation est invalide, expirée ou déjà utilisée.",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!token) {
      setError("Le lien ne contient pas de jeton d’invitation.");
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

    if (!fullName.trim()) {
      setError("Renseignez votre nom complet.");
      return;
    }

    setLoading(true);
    try {
      await acceptInvitation({
        token,
        full_name: fullName.trim(),
        password,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "L’invitation n’a pas pu être acceptée.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell eyebrow="Invitation" title="Rejoignez votre équipe sur ChurnSight." text="Créez votre accès pour consulter les clients à risque et suivre les actions de rétention avec votre équipe.">
      <section className="space-y-5">
        <h2 className="font-display text-[2.25rem] font-semibold leading-tight tracking-display text-ink">Rejoindre l’équipe</h2>

        {previewError && (
          <p role="alert" className="text-red-900">
            {previewError}
          </p>
        )}

        {preview && (
          <p className="text-ink-soft">
            <strong>{preview.organization_name}</strong> vous invite avec le rôle{" "}
            <strong>{ROLE_LABELS[preview.role] ?? preview.role}</strong> (
            {preview.email}).
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-ink">
              Nom complet
            </span>
            <input
              type="text"
              required
              maxLength={255}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="w-full rounded-xl border border-line-strong bg-white h-12 px-4 text-ink transition-[border-color,box-shadow] hover:border-ink/30 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/15"
              autoComplete="name"
            />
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

          {error && (
            <p role="alert" className="rounded-md bg-red-50 p-3 text-red-900">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !token || preview === null}
            className={buttonClasses({ size: "lg", className: "w-full" })}
          >
            {loading ? "Création du compte…" : "Créer mon compte"}
          </button>
        </form>

        <Link href="/auth/login" className="text-brand-800 underline">
          J’ai déjà un compte
        </Link>
      </section>
    </AuthShell>
  );
}
