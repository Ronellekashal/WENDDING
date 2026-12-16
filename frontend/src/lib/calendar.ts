import type { WeddingEvent } from "./types";

const DEFAULT_DURATION_H = 4; // pour les événements « à partir de »

function endOf(e: WeddingEvent): Date {
  return e.ends_at ? new Date(e.ends_at) : new Date(new Date(e.starts_at).getTime() + DEFAULT_DURATION_H * 3600_000);
}

function stamp(d: Date): string {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function location(e: WeddingEvent): string {
  return [e.venue_name, e.address].filter(Boolean).join(", ");
}

function details(e: WeddingEvent): string {
  return `Mariage d'Hervé & Esther — ${e.name}.` + (e.dress_code ? ` Dress code : ${e.dress_code}.` : "");
}

export function googleCalendarUrl(e: WeddingEvent): string {
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: `Hervé & Esther — ${e.name}`,
    dates: `${stamp(new Date(e.starts_at))}/${stamp(endOf(e))}`,
    location: location(e),
    details: details(e),
    ctz: "Africa/Lubumbashi",
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

function escapeIcs(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

/** Fichier .ics (Apple Calendrier, Outlook, Google…) contenant un ou plusieurs événements. */
export function icsFile(events: WeddingEvent[]): string {
  const now = stamp(new Date());
  const body = events.flatMap((e) => [
    "BEGIN:VEVENT",
    `UID:${e.slug}@herve-esther-2027`,
    `DTSTAMP:${now}`,
    `DTSTART:${stamp(new Date(e.starts_at))}`,
    `DTEND:${stamp(endOf(e))}`,
    `SUMMARY:${escapeIcs(`Hervé & Esther — ${e.name}`)}`,
    `LOCATION:${escapeIcs(location(e))}`,
    `DESCRIPTION:${escapeIcs(details(e))}`,
    "END:VEVENT",
  ]);
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Herve & Esther 2027//FR", "CALSCALE:GREGORIAN",
    ...body, "END:VCALENDAR"].join("\r\n");
}

export function mapEmbedUrl(e: WeddingEvent): string | null {
  if (!e.location_verified || e.latitude == null || e.longitude == null) return null;
  return `https://maps.google.com/maps?q=${e.latitude},${e.longitude}&z=16&output=embed`;
}
