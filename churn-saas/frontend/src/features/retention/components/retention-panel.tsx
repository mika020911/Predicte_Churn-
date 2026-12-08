"use client";

import { useState, type FormEvent } from "react";
import { featureLabel } from "@/features/customers/risk";
import { Button, Dialog, Select, fieldClasses } from "@/shared/ui";
import {
  ACTION_TYPE_LABELS,
  ACTION_TYPE_OPTIONS,
  RETENTION_STATUS_LABELS,
  RETENTION_STATUS_OPTIONS,
} from "../labels";
import type { CustomerRetention } from "../hooks/use-customer-retention";
import type { ActionType, RetentionStatus, SuggestedAction } from "../types";
import { ActionTimeline } from "./action-timeline";

/** Statut et propriétaire du suivi, en version compacte. */
export function RetentionFollowUp({ retention }: { retention: CustomerRetention }) {
  const { writable, status, ownerId, ownerLabel, users, saving } = retention;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor="retention-status" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
          Statut du suivi
        </label>
        {writable ? (
          <Select
            id="retention-status"
            value={status}
            onChange={(event) => void retention.changeStatus(event.target.value as RetentionStatus)}
            disabled={saving === "status"}
            className="h-11"
          >
            {RETENTION_STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {RETENTION_STATUS_LABELS[option]}
              </option>
            ))}
          </Select>
        ) : (
          <p id="retention-status" className="font-semibold text-ink">
            {RETENTION_STATUS_LABELS[status]}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="retention-owner" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
          Responsable
        </label>
        {writable ? (
          <Select
            id="retention-owner"
            value={ownerId}
            onChange={(event) => void retention.changeOwner(event.target.value)}
            disabled={saving === "owner"}
            className="h-11"
          >
            <option value="">Non attribué</option>
            {users.map((member) => (
              <option key={member.id} value={member.id}>
                {member.full_name}
                {member.is_active ? "" : " (désactivé)"}
              </option>
            ))}
          </Select>
        ) : (
          <p id="retention-owner" className="font-semibold text-ink">
            {ownerLabel}
          </p>
        )}
      </div>
    </div>
  );
}

/** Actions recommandées par le modèle, ajoutables en un clic. */
export function SuggestedActions({
  retention,
  suggestions,
}: {
  retention: CustomerRetention;
  suggestions: SuggestedAction[];
}) {
  const [added, setAdded] = useState<number[]>([]);

  if (suggestions.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-line-strong bg-cream px-4 py-4 text-sm text-ink-soft">
        Aucune action recommandée pour ce client.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
      {suggestions.map((suggestion, index) => {
        const done = added.includes(index);
        return (
          <li key={`${suggestion.action_type}-${index}`} className="flex items-center gap-4 bg-white px-4 py-3.5">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink">{suggestion.label}</p>
              <p className="mt-0.5 text-xs text-ink-soft">
                {ACTION_TYPE_LABELS[suggestion.action_type]}
                {suggestion.feature ? ` · cible : ${featureLabel(suggestion.feature).toLowerCase()}` : ""}
              </p>
            </div>
            {retention.writable ? (
              done ? (
                <span className="shrink-0 text-xs font-semibold text-emerald-700">Ajoutée ✓</span>
              ) : (
                <Button
                  size="sm"
                  variant="secondary"
                  loading={retention.busySuggestion === index}
                  disabled={retention.busySuggestion !== null}
                  onClick={async () => {
                    const ok = await retention.addSuggestion(suggestion, index);
                    if (ok) setAdded((current) => [...current, index]);
                  }}
                >
                  Ajouter
                </Button>
              )
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

/** Fenêtre « Nouvelle action ». */
export function NewActionDialog({
  retention,
  open,
  onClose,
}: {
  retention: CustomerRetention;
  open: boolean;
  onClose: () => void;
}) {
  const [actionType, setActionType] = useState<ActionType>("call");
  const [note, setNote] = useState("");
  const [dueDate, setDueDate] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const ok = await retention.createAction({ actionType, note, dueDate });
    if (ok) {
      setActionType("call");
      setNote("");
      setDueDate("");
      onClose();
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Nouvelle action"
      description="L’action est ajoutée au journal du client avec le statut « à faire »."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="new-action-type" className="mb-2 block text-sm font-semibold text-ink">
              Type d’action
            </label>
            <Select
              id="new-action-type"
              value={actionType}
              onChange={(event) => setActionType(event.target.value as ActionType)}
            >
              {ACTION_TYPE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {ACTION_TYPE_LABELS[option]}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label htmlFor="new-action-due" className="mb-2 block text-sm font-semibold text-ink">
              Échéance
            </label>
            <input
              id="new-action-due"
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              className={`${fieldClasses} h-12`}
            />
          </div>
        </div>
        <div>
          <label htmlFor="new-action-note" className="mb-2 block text-sm font-semibold text-ink">
            Note <span className="font-normal text-ink-soft">(optionnelle)</span>
          </label>
          <textarea
            id="new-action-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={4000}
            rows={3}
            placeholder="Contenu de l’action…"
            className={`${fieldClasses} py-3`}
          />
        </div>

        {retention.error ? (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
            {retention.error}
          </p>
        ) : null}

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" loading={retention.saving === "create"}>
            Ajouter l’action
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

/** Journal complet des actions (timeline). */
export function ActionJournal({ retention }: { retention: CustomerRetention }) {
  if (retention.loading) {
    return <p className="text-sm text-ink-soft">Chargement des actions…</p>;
  }
  return (
    <ActionTimeline
      actions={retention.actions}
      canWrite={retention.writable}
      onUpdated={retention.actionUpdated}
    />
  );
}
