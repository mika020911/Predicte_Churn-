/**
 * Transforme le corps d'une erreur FastAPI en message lisible en français.
 *
 * FastAPI renvoie `detail` sous forme de chaîne pour les erreurs métier
 * (401, 403, 409…) et sous forme de liste pour les erreurs de validation
 * (422). Sans cette conversion, l'interface affichait « [object Object] ».
 */

const FIELD_LABELS: Record<string, string> = {
  email: "Adresse email",
  password: "Mot de passe",
  new_password: "Nouveau mot de passe",
  full_name: "Nom complet",
  organization_name: "Nom de l’organisation",
  token: "Lien",
};

type ValidationItem = { loc?: unknown; msg?: unknown; type?: unknown };

function translateMessage(field: string | undefined, msg: string): string {
  if (field === "email" || /email address/i.test(msg)) {
    if (/special-use or reserved name/i.test(msg)) {
      return "Adresse email invalide : ce domaine est réservé (par exemple .local, .test ou localhost). Utilisez une adresse réelle, par exemple nom@entreprise.com.";
    }
    if (/should have a period/i.test(msg)) {
      return "Adresse email invalide : le domaine après le @ doit contenir un point (par exemple nom@entreprise.com).";
    }
    return "Adresse email invalide. Vérifiez son format (par exemple nom@entreprise.com).";
  }

  if (/field required|missing/i.test(msg)) {
    return "Ce champ est obligatoire.";
  }

  if (/at least 1 character|string_too_short/i.test(msg)) {
    return "Ce champ ne peut pas être vide.";
  }

  // Les validateurs du backend écrivent déjà en français : on retire le préfixe Pydantic.
  return msg.replace(/^Value error,\s*/i, "");
}

function validationMessage(item: ValidationItem): string | null {
  if (typeof item?.msg !== "string") return null;
  const loc = Array.isArray(item.loc) ? item.loc : [];
  const field = typeof loc[loc.length - 1] === "string" ? (loc[loc.length - 1] as string) : undefined;
  const text = translateMessage(field, item.msg);
  const label = field ? FIELD_LABELS[field] : undefined;
  if (!label || text.startsWith(label) || field === "email") return text;
  return `${label} : ${text.charAt(0).toLowerCase()}${text.slice(1)}`;
}

export function apiErrorMessage(body: unknown, fallback: string): string {
  if (!body || typeof body !== "object" || !("detail" in body)) return fallback;

  const detail = (body as { detail: unknown }).detail;
  if (typeof detail === "string" && detail.trim()) return detail;

  if (Array.isArray(detail)) {
    const messages = Array.from(
      new Set(
        detail
          .map((item) => validationMessage(item as ValidationItem))
          .filter((message): message is string => Boolean(message)),
      ),
    );
    if (messages.length > 0) return messages.join(" ");
  }

  return fallback;
}
