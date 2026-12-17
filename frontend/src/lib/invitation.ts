import "server-only";
import { API_URL } from "./api";
import type { GuestInvitation } from "./types";

export const CODE_RE = /^HE2027-[2-9A-HJKMNP-TV-Z]{5}$/;
const TOKEN_RE = /^[A-Za-z0-9_-]{16,128}$/;

export type InvitationResult =
  | { state: "ok"; invitation: GuestInvitation }
  | { state: "invalid" } // lien incomplet, erroné, régénéré ou annulé
  | { state: "unavailable" }; // API non configurée ou injoignable

/** Vérifie la forme du lien avant tout appel : évite d'envoyer n'importe quoi à l'API. */
export function cleanLink(code: string, k: string | undefined): { code: string; k: string } | null {
  const c = decodeURIComponent(code).trim().toUpperCase();
  return CODE_RE.test(c) && k && TOKEN_RE.test(k) ? { code: c, k } : null;
}

/** Appel à l'API pour une invitation, jamais mis en cache (lien personnel). */
export async function guestApi(code: string, k: string, suffix = "", track = false): Promise<Response | null> {
  if (!API_URL) return null;
  const params = new URLSearchParams({ k });
  if (!suffix && !track) params.set("track", "false");
  try {
    return await fetch(`${API_URL}/api/v1/invitations/${encodeURIComponent(code)}${suffix}?${params}`, {
      cache: "no-store",
      // Généreux : un serveur gratuit endormi met jusqu'à une minute à se réveiller.
      signal: AbortSignal.timeout(45000),
    });
  } catch {
    return null;
  }
}

export async function getInvitation(code: string, k: string | undefined): Promise<InvitationResult> {
  const link = cleanLink(code, k);
  if (!link) return { state: "invalid" };
  // track=false : les aperçus de lien (WhatsApp…) ne comptent pas comme une ouverture ;
  // l'ouverture est enregistrée quand l'invité ouvre vraiment l'enveloppe.
  const res = await guestApi(link.code, link.k);
  if (!res) return { state: "unavailable" };
  if (res.status === 404 || res.status === 422) return { state: "invalid" };
  if (!res.ok) return { state: "unavailable" };
  return { state: "ok", invitation: (await res.json()) as GuestInvitation };
}
