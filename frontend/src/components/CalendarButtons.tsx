"use client";
import { googleCalendarUrl, icsFile } from "@/lib/calendar";
import type { WeddingEvent } from "@/lib/types";

function download(events: WeddingEvent[], filename: string) {
  const blob = new Blob([icsFile(events)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const btn = "inline-flex min-h-11 items-center rounded-full border px-5 text-sm transition-colors";

export function CalendarButtons({ event, tone = "dark" }: { event: WeddingEvent; tone?: "dark" | "light" }) {
  const color = tone === "dark" ? "border-ink/20 hover:border-gold hover:text-gold" : "border-current/40 hover:bg-white/10";
  return (
    <div className="flex flex-wrap gap-2">
      <a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer" className={`${btn} ${color}`}>
        Google Agenda
      </a>
      <button type="button" onClick={() => download([event], `${event.slug}.ics`)} className={`${btn} ${color}`}>
        Apple / Outlook (.ics)
      </button>
    </div>
  );
}

export function AddAllToCalendar({ events }: { events: WeddingEvent[] }) {
  return (
    <button
      type="button"
      onClick={() => download(events, "mariage-herve-esther-2027.ics")}
      className="inline-flex min-h-12 items-center rounded-full bg-ink px-7 text-[15px] text-cream transition-colors hover:bg-bordeaux"
    >
      Ajouter toute la journée à mon agenda
    </button>
  );
}
