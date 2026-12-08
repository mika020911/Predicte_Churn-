"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/features/auth/context/auth-context";
import { canWrite } from "@/features/auth/permissions";
import {
  createCustomerAction,
  getCustomerActions,
  getRetentionUsers,
  updateCustomerRetention,
} from "../api/retention-api";
import type {
  ActionType,
  CustomerAction,
  RetentionStatus,
  RetentionUser,
  SuggestedAction,
} from "../types";

export type NewActionInput = {
  actionType: ActionType;
  note: string;
  dueDate: string;
};

/**
 * État partagé du suivi de rétention d'un client : statut, propriétaire,
 * journal des actions. Utilisé par plusieurs blocs de la fiche client.
 */
export function useCustomerRetention({
  customerId,
  retentionStatus,
  ownerUserId,
}: {
  customerId: number;
  retentionStatus: RetentionStatus;
  ownerUserId: number | null;
}) {
  const { token, user } = useAuth();
  const writable = canWrite(user?.role);

  const [status, setStatus] = useState<RetentionStatus>(retentionStatus);
  const [ownerId, setOwnerId] = useState(ownerUserId ? String(ownerUserId) : "");
  const [users, setUsers] = useState<RetentionUser[]>([]);
  const [actions, setActions] = useState<CustomerAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<"status" | "owner" | "create" | null>(null);
  const [busySuggestion, setBusySuggestion] = useState<number | null>(null);

  useEffect(() => {
    setStatus(retentionStatus);
  }, [retentionStatus]);

  useEffect(() => {
    setOwnerId(ownerUserId ? String(ownerUserId) : "");
  }, [ownerUserId]);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    setLoading(true);
    getCustomerActions(token, customerId)
      .then((data) => {
        if (!cancelled) setActions(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Impossible de charger les actions.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    if (writable) {
      getRetentionUsers(token)
        .then((data) => {
          if (!cancelled) setUsers(data);
        })
        .catch(() => {
          // Lecture des membres réservée aux admins/analystes : le sélecteur
          // reste vide sans bloquer la fiche.
        });
    }

    return () => {
      cancelled = true;
    };
  }, [token, customerId, writable]);

  const ownerLabel = ownerId
    ? (users.find((member) => member.id === Number(ownerId))?.full_name ?? `Utilisateur #${ownerId}`)
    : "Non attribué";

  async function changeStatus(nextStatus: RetentionStatus) {
    if (!token || !writable) return;
    setSaving("status");
    setError(null);
    try {
      const updated = await updateCustomerRetention(token, customerId, {
        retention_status: nextStatus,
      });
      setStatus(updated.retention_status);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Changement de statut impossible.");
    } finally {
      setSaving(null);
    }
  }

  async function changeOwner(value: string) {
    if (!token || !writable) return;
    setSaving("owner");
    setError(null);
    try {
      const updated = await updateCustomerRetention(token, customerId, {
        owner_user_id: value ? Number(value) : null,
      });
      setOwnerId(updated.owner_user_id ? String(updated.owner_user_id) : "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Changement de propriétaire impossible.");
    } finally {
      setSaving(null);
    }
  }

  /** Crée une action ; renvoie true si elle a été enregistrée. */
  async function createAction(input: NewActionInput): Promise<boolean> {
    if (!token || !writable) return false;
    setSaving("create");
    setError(null);
    try {
      const created = await createCustomerAction(token, customerId, {
        action_type: input.actionType,
        status: "todo",
        note: input.note.trim() ? input.note.trim() : null,
        due_date: input.dueDate || null,
      });
      setActions((current) => [created, ...current]);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ajout de l’action impossible.");
      return false;
    } finally {
      setSaving(null);
    }
  }

  /** Ajoute une action recommandée ; renvoie true si elle a été enregistrée. */
  async function addSuggestion(suggestion: SuggestedAction, index: number): Promise<boolean> {
    if (!token || !writable) return false;
    setBusySuggestion(index);
    setError(null);
    try {
      const created = await createCustomerAction(token, customerId, {
        action_type: suggestion.action_type,
        status: "todo",
        note: suggestion.label,
        due_date: null,
      });
      setActions((current) => [created, ...current]);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ajout de l’action impossible.");
      return false;
    } finally {
      setBusySuggestion(null);
    }
  }

  function actionUpdated(updated: CustomerAction) {
    setActions((current) => current.map((action) => (action.id === updated.id ? updated : action)));
  }

  return {
    writable,
    status,
    ownerId,
    ownerLabel,
    users,
    actions,
    loading,
    error,
    setError,
    saving,
    busySuggestion,
    changeStatus,
    changeOwner,
    createAction,
    addSuggestion,
    actionUpdated,
  };
}

export type CustomerRetention = ReturnType<typeof useCustomerRetention>;
