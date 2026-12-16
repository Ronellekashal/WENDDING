import type { Metadata } from "next";
import { CalendarButtons } from "@/components/CalendarButtons";
import { MapBlock } from "@/components/MapBlock";
import { Reveal } from "@/components/Reveal";
import { Swatches } from "@/components/Swatches";
import { PageHero } from "@/components/ui";
import { getEvents } from "@/lib/api";
import { formatSlot } from "@/lib/format";
import type { WeddingEvent } from "@/lib/types";

export const metadata: Metadata = { title: "Les cérémonies" };

const LOOK = {
  civil: {
    eyebrow: "Le matin",
    style: (e: WeddingEvent) => ({ background: e.theme.primary, color: "#FBEFF0" }),
    accent: (e: WeddingEvent) => e.theme.accent,
    tone: "light" as const,
    text: "Nous nous dirons « oui » devant la loi, entourés de nos familles et de nos proches. Une cérémonie aux couleurs du bordeaux, de l'olive et du rose pâle.",
  },
  religious: {
    eyebrow: "À midi",
    style: (e: WeddingEvent) => ({ background: e.theme.background, color: e.theme.text }),
    accent: (e: WeddingEvent) => e.theme.primary,
    tone: "dark" as const,
    text: "Nous unirons nos vies devant Dieu, dans la lumière et la simplicité. Aucun dress code n'est imposé : venez tels que vous êtes.",
  },
  party: {
    eyebrow: "Le soir",
    style: (e: WeddingEvent) => ({ background: e.theme.background, color: e.theme.text }),
    accent: (e: WeddingEvent) => e.theme.secondary,
    tone: "light" as const,
    text: "La nuit nous appartiendra. Une soirée dansante tout en noir, pour célébrer, rire et danser jusqu'au bout de la nuit.",
  },
};

export default async function CeremoniesPage() {
  const events = await getEvents();
  return (
    <>
      <PageHero
        eyebrow="Vendredi 19 février 2027"
        title="Les cérémonies"
        intro="Trois moments indépendants, chacun avec son lieu, son horaire et son identité. Votre invitation précise ceux auxquels vous êtes convié."
      />
      {events.map((e) => {
        const look = LOOK[e.kind];
        return (
          <section key={e.slug} id={e.slug} className="scroll-mt-16 px-5 py-24 sm:px-8 sm:py-32" style={look.style(e)}>
            <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-2 lg:gap-20">
              <Reveal>
                <p className="font-display text-xl italic" style={{ color: look.accent(e) }}>{look.eyebrow}</p>
                <h2 className="font-display mt-3 text-5xl leading-[1.04] font-light sm:text-6xl">{e.name}</h2>
                <p className="font-display mt-4 text-3xl font-light" style={{ color: look.accent(e) }}>
                  {formatSlot(e.starts_at, e.ends_at)}
                </p>
                <p className="mt-8 max-w-md opacity-85">{e.description ?? look.text}</p>
                <dl className="mt-10 space-y-6">
                  <div>
                    <dt className="text-sm opacity-70">Lieu</dt>
                    <dd className="font-display text-2xl">{e.venue_name}</dd>
                    {e.address && <dd className="opacity-85">{e.address}</dd>}
                  </div>
                  <div>
                    <dt className="text-sm opacity-70">Tenue</dt>
                    <dd className="font-display text-2xl">{e.dress_code}</dd>
                    <dd className="mt-4"><Swatches kind={e.kind} ring={look.tone === "light" ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.15)"} /></dd>
                  </div>
                </dl>
                <div className="mt-10"><CalendarButtons event={e} tone={look.tone} /></div>
              </Reveal>
              <Reveal delay={0.15} className="lg:pt-10">
                <MapBlock event={e} tone={look.tone} />
              </Reveal>
            </div>
          </section>
        );
      })}
    </>
  );
}
