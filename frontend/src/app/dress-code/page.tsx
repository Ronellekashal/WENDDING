import type { Metadata } from "next";
import { Reveal } from "@/components/Reveal";
import { Swatches } from "@/components/Swatches";
import { PageHero } from "@/components/ui";
import { getEvents } from "@/lib/api";
import { formatSlot } from "@/lib/format";

export const metadata: Metadata = { title: "Dress code" };

const NOTES = {
  civil: "Laissez-vous inspirer par ces trois couleurs : une tenue unie, un accessoire, une touche de couleur… l'essentiel est d'être en harmonie avec la palette.",
  religious: "Aucun dress code n'est imposé pour la cérémonie religieuse.",
  party: "Pour la soirée dansante, le noir est de rigueur.",
};

export default async function DressCodePage() {
  const events = await getEvents();
  return (
    <>
      <PageHero eyebrow="Pour être en harmonie" title="Dress code" intro="Chaque cérémonie a son thème vestimentaire." />
      <section className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-3">
          {events.map((e, i) => {
            const dark = e.kind === "party";
            const civil = e.kind === "civil";
            return (
              <Reveal key={e.slug} delay={i * 0.1} className="h-full">
                <article
                  className="flex h-full flex-col rounded-[2rem] p-9"
                  style={{
                    background: civil ? "#FBEFF0" : e.theme.background,
                    color: dark ? e.theme.text : "#1f1a17",
                    boxShadow: dark ? "none" : "inset 0 0 0 1px var(--color-line)",
                  }}
                >
                  <p className="text-sm opacity-70">{formatSlot(e.starts_at, e.ends_at)}</p>
                  <h2 className="font-display mt-2 text-3xl">{e.name}</h2>
                  <p className="font-display mt-6 text-2xl italic" style={{ color: dark ? e.theme.secondary : civil ? e.theme.primary : e.theme.primary }}>
                    {e.dress_code}
                  </p>
                  <div className="mt-6">
                    <Swatches kind={e.kind} ring={dark ? "rgba(232,217,181,0.6)" : "rgba(0,0,0,0.15)"} />
                  </div>
                  <p className="mt-auto pt-8 text-[15px] opacity-80">{NOTES[e.kind]}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>
    </>
  );
}
