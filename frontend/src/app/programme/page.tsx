import type { Metadata } from "next";
import { AddAllToCalendar, CalendarButtons } from "@/components/CalendarButtons";
import { Countdown } from "@/components/Countdown";
import { Reveal } from "@/components/Reveal";
import { ButtonLink, PageHero } from "@/components/ui";
import { getEvents } from "@/lib/api";
import { formatSlot, formatTime, WEDDING_START } from "@/lib/format";

export const metadata: Metadata = { title: "Programme" };

export default async function ProgrammePage() {
  const events = await getEvents();
  return (
    <>
      <PageHero eyebrow="Vendredi 19 février 2027" title="Le programme de la journée" />
      <section className="px-5 py-16 text-center sm:px-8">
        <p className="mb-6 text-muted">Il nous reste</p>
        <div className="flex justify-center"><Countdown target={WEDDING_START} /></div>
        <div className="mt-12"><AddAllToCalendar events={events} /></div>
      </section>

      <section className="px-5 pb-28 sm:px-8">
        <ol className="mx-auto max-w-4xl">
          {events.map((e, i) => (
            <Reveal as="li" key={e.slug} delay={i * 0.08} className="grid gap-6 border-t border-line py-12 sm:grid-cols-[180px_1fr] sm:gap-12">
                <div>
                  <p className="font-display text-5xl font-light text-gold">{formatTime(e.starts_at)}</p>
                  <p className="mt-1 text-sm text-muted">{formatSlot(e.starts_at, e.ends_at)}</p>
                </div>
                <div>
                  <h2 className="font-display text-4xl font-light">{e.name}</h2>
                  <p className="mt-3 font-medium">{e.venue_name}</p>
                  {e.address && <p className="text-muted">{e.address}</p>}
                  <p className="mt-3"><span className="text-muted">Tenue : </span>{e.dress_code}</p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    <ButtonLink href={`/ceremonies#${e.slug}`} variant="outline">Détails et carte</ButtonLink>
                    {e.directions_url && <ButtonLink href={e.directions_url} external variant="outline">Itinéraire</ButtonLink>}
                  </div>
                  <div className="mt-4"><CalendarButtons event={e} /></div>
                </div>
              </Reveal>
          ))}
        </ol>
      </section>
    </>
  );
}
