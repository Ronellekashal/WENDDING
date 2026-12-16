import type { Metadata } from "next";
import { MapBlock } from "@/components/MapBlock";
import { Reveal } from "@/components/Reveal";
import { PageHero } from "@/components/ui";
import { getEvents } from "@/lib/api";
import { formatSlot } from "@/lib/format";

export const metadata: Metadata = { title: "Localisation" };

export default async function LocalisationPage() {
  const events = await getEvents();
  return (
    <>
      <PageHero eyebrow="Lubumbashi" title="Les lieux" intro="Retrouvez chaque lieu, sa carte et l'itinéraire pour vous y rendre." />
      <section className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-5xl space-y-20">
          {events.map((e) => (
            <Reveal key={e.slug}>
              <article className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:gap-12">
                <div>
                  <p className="font-display text-xl italic text-gold">{e.name}</p>
                  <h2 className="font-display mt-2 text-4xl font-light">{e.venue_name}</h2>
                  {e.address && <p className="mt-2 text-muted">{e.address}</p>}
                  <p className="mt-4">{formatSlot(e.starts_at, e.ends_at)}</p>
                </div>
                <MapBlock event={e} />
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
