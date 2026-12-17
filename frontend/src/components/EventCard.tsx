import Link from "next/link";
import { formatSlot } from "@/lib/format";
import type { WeddingEvent } from "@/lib/types";

/** Carte d'une cérémonie, dans sa propre identité visuelle. */
const MOMENT = { civil: "Le matin", religious: "À midi", party: "Le soir" } as const;

export const MOMENTS = MOMENT;

/** Couleurs de la carte selon la cérémonie (fond, texte, accent, filet). */
export function eventLook(event: WeddingEvent) {
  const t = event.theme;
  return {
    civil: { bg: t.primary, fg: "#FBEFF0", accent: t.accent, line: "rgba(242,215,217,0.35)" },
    religious: { bg: t.background, fg: t.text, accent: t.primary, line: "rgba(184,151,90,0.4)" },
    party: { bg: t.background, fg: t.text, accent: t.secondary, line: "rgba(201,165,92,0.35)" },
  }[event.kind];
}

export function EventCard({ event }: { event: WeddingEvent }) {
  const t = event.theme;
  const looks = eventLook(event);

  return (
    <Link
      href={`/ceremonies#${event.slug}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-[2rem] p-8 transition-transform duration-500 hover:-translate-y-1 sm:p-10"
      style={{ background: looks.bg, color: looks.fg, boxShadow: `inset 0 0 0 1px ${looks.line}` }}
    >
      {event.kind === "civil" && (
        <div className="absolute -top-16 -right-16 h-48 w-48 rounded-full" style={{ background: t.secondary }} aria-hidden />
      )}
      {event.kind === "party" && (
        <div className="absolute inset-x-0 top-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${t.secondary}, transparent)` }} aria-hidden />
      )}
      <p className="font-display relative text-xl italic opacity-75">{MOMENT[event.kind]}</p>
      <h3 className="font-display relative mt-3 text-3xl leading-tight sm:text-4xl">{event.name}</h3>
      <p className="relative mt-2 text-lg" style={{ color: looks.accent }}>{formatSlot(event.starts_at, event.ends_at)}</p>
      <div className="relative my-6 h-px" style={{ background: looks.line }} />
      <p className="relative font-medium">{event.venue_name}</p>
      {event.address && <p className="relative opacity-80">{event.address}</p>}
      <p className="relative mt-auto pt-8 text-sm">
        <span className="opacity-70">Tenue : </span>
        {event.dress_code}
      </p>
      <span className="relative mt-6 inline-flex items-center gap-2 text-sm opacity-80 transition-opacity group-hover:opacity-100">
        Découvrir <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
      </span>
    </Link>
  );
}
