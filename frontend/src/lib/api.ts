import "server-only";
import { FALLBACK_EVENTS, FALLBACK_SETTINGS } from "./fallback";
import type { PublicSettings, WeddingEvent } from "./types";

/**
 * Adresse de l'API. Sur Vercel sans API_URL (site seul, avant la phase 3), aucune requête n'est faite :
 * le site affiche directement les données par défaut de fallback.ts.
 */
export const API_URL = process.env.API_URL ?? (process.env.VERCEL ? null : "http://localhost:8000");

async function getJson<T>(path: string): Promise<T | null> {
  if (!API_URL) return null;
  try {
    const res = await fetch(`${API_URL}${path}`, {
      next: { revalidate: 60 }, // les modifications de l'administration apparaissent en moins d'une minute
      signal: AbortSignal.timeout(3000),
    });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

export async function getEvents(): Promise<WeddingEvent[]> {
  const events = await getJson<WeddingEvent[]>("/api/v1/events");
  return events && events.length ? events : FALLBACK_EVENTS;
}

export async function getSettings(): Promise<PublicSettings> {
  const rows = await getJson<{ key: string; value: unknown }[]>("/api/v1/settings/public");
  if (!rows) return FALLBACK_SETTINGS;
  return { ...FALLBACK_SETTINGS, ...Object.fromEntries(rows.map((r) => [r.key, r.value])) };
}

export function setting<T>(settings: PublicSettings, key: string, fallback: T): T {
  const v = settings[key];
  return (v ?? fallback) as T;
}
