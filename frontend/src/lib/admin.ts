import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { API_URL } from "./api";
import type { AdminInvitation, InvitationKind, InvitationStatus, TeamRole, TeamUser } from "./types";

export const SESSION_COOKIE = "he_equipe";
export const apiConfigured = Boolean(API_URL);

export const ROLE_LABEL: Record<TeamRole, string> = {
  admin: "Administrateur", coordinator: "Coordination", reception: "Accueil", photographer: "Photographe",
};
export const STATUS_LABEL: Record<InvitationStatus, string> = {
  draft: "Brouillon", generated: "À envoyer", sent: "Envoyée", opened: "Ouverte", responded: "A répondu", cancelled: "Annulée",
};
export const KIND_LABEL: Record<InvitationKind, string> = { individual: "Individuelle", couple: "Couple", family: "Famille" };

export async function sessionToken(): Promise<string | null> {
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

/** Appel à l'API avec la session de l'équipe. null si l'API est absente ou injoignable. */
export async function adminFetch(path: string, init: RequestInit = {}): Promise<Response | null> {
  if (!API_URL) return null;
  const token = await sessionToken();
  const h = new Headers(init.headers);
  if (token) h.set("Authorization", `Bearer ${token}`);
  if (init.body && !h.has("Content-Type")) h.set("Content-Type", "application/json");
  const fwd = (await headers()).get("x-forwarded-for");
  if (fwd) h.set("X-Forwarded-For", fwd);
  try {
    return await fetch(`${API_URL}/api/v1${path}`, { ...init, headers: h, cache: "no-store", signal: AbortSignal.timeout(45000) });
  } catch {
    return null;
  }
}

/** Membre connecté, sinon renvoi vers la page de connexion. */
export const requireUser = cache(async (): Promise<TeamUser> => {
  if (!(await sessionToken())) redirect("/admin/connexion");
  const res = await adminFetch("/auth/me");
  if (res?.status === 401) redirect("/admin/connexion?expiree=1");
  if (!res?.ok) throw new Error("API indisponible");
  return (await res.json()) as TeamUser;
});

export function canManageInvitations(user: TeamUser): boolean {
  return user.role === "admin" || user.role === "coordinator";
}

export async function getJsonOrThrow<T>(path: string): Promise<T | null> {
  const res = await adminFetch(path);
  if (res?.status === 401) redirect("/admin/connexion?expiree=1");
  if (res?.status === 404 || res?.status === 422) return null;
  if (!res?.ok) throw new Error("API indisponible");
  return (await res.json()) as T;
}

export const listInvitations = () => getJsonOrThrow<AdminInvitation[]>("/admin/invitations");
export const getAdminInvitation = (id: string) =>
  /^[0-9a-f-]{36}$/i.test(id) ? getJsonOrThrow<AdminInvitation>(`/admin/invitations/${id}`) : Promise.resolve(null);

/** Message d'erreur lisible à partir d'une réponse d'erreur de l'API. */
export async function apiError(res: Response | null, fallback = "Une erreur est survenue. Réessayez."): Promise<string> {
  if (!res) return "Le serveur ne répond pas. Réessayez dans un instant.";
  try {
    const body = (await res.json()) as { detail?: unknown };
    if (typeof body.detail === "string") return body.detail;
    if (Array.isArray(body.detail)) {
      return body.detail
        .map((d: { msg?: string }) => (d.msg ?? "").replace(/^Value error, /, ""))
        .filter(Boolean)
        .join(" ");
    }
  } catch { /* corps non JSON */ }
  return fallback;
}
