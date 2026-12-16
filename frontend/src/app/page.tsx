import Link from "next/link";
import { EventCard } from "@/components/EventCard";
import { Hero } from "@/components/Hero";
import { Reveal } from "@/components/Reveal";
import { ButtonLink, Eyebrow, Ornament, SectionTitle } from "@/components/ui";
import { getEvents, getSettings, setting } from "@/lib/api";
import { PHOTOS, STORY } from "@/lib/content";
import { formatTime } from "@/lib/format";

export default async function Home() {
  const [events, settings] = await Promise.all([getEvents(), getSettings()]);
  const tagline = setting(settings, "wedding.tagline", "Deux cœurs, une promesse, un seul chemin.");
  const giftsTitle = setting(settings, "gifts.title", "Votre présence est notre plus beau cadeau");

  return (
    <>
      <Hero tagline={tagline} photo={PHOTOS.hero} />

      {/* Les trois cérémonies */}
      <section className="px-5 py-24 sm:px-8 sm:py-32">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <SectionTitle
              eyebrow="Une journée, trois moments"
              title="Les cérémonies"
              intro="Chaque moment de la journée a sa couleur. Votre invitation personnelle précise les cérémonies auxquelles vous êtes convié."
            />
          </Reveal>
          <div className="grid gap-6 md:grid-cols-3">
            {events.map((e, i) => (
              <Reveal key={e.slug} delay={i * 0.12} className="h-full">
                <EventCard event={e} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Notre histoire — extrait */}
      <section className="bg-paper px-5 py-24 sm:px-8 sm:py-32">
        <Reveal className="mx-auto max-w-3xl text-center">
          <Eyebrow>Notre histoire</Eyebrow>
          <blockquote className="font-display mt-6 text-3xl leading-snug font-light sm:text-[2.6rem]">
            « {STORY[0].text} »
          </blockquote>
          <Ornament className="mx-auto mt-10" />
          <div className="mt-10">
            <ButtonLink href="/notre-histoire" variant="outline">Lire notre histoire</ButtonLink>
          </div>
        </Reveal>
      </section>

      {/* Programme condensé */}
      <section className="px-5 py-24 sm:px-8 sm:py-32">
        <div className="mx-auto max-w-4xl">
          <Reveal><SectionTitle eyebrow="Vendredi 19 février 2027" title="Le programme" /></Reveal>
          <ol className="relative border-l border-gold-soft pl-8 sm:pl-12">
            {events.map((e, i) => (
              <Reveal as="li" key={e.slug} delay={i * 0.1} className="relative pb-12 last:pb-0">
                  <span className="absolute top-2.5 -left-[37px] h-2.5 w-2.5 rotate-45 border border-gold bg-cream sm:-left-[53px]" aria-hidden />
                  <p className="font-display text-4xl font-light text-gold">{formatTime(e.starts_at)}</p>
                  <p className="font-display mt-1 text-2xl">{e.name}</p>
                  <p className="text-muted">{e.venue_name}{e.address ? ` — ${e.address}` : ""}</p>
                </Reveal>
            ))}
          </ol>
          <div className="mt-14 text-center">
            <ButtonLink href="/programme">Voir le programme complet</ButtonLink>
          </div>
        </div>
      </section>

      {/* Galerie et cadeaux */}
      <section className="px-5 pb-24 sm:px-8 sm:pb-32">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-2">
          <Reveal className="h-full">
            <Link href="/galerie" className="group flex h-full min-h-80 flex-col justify-end overflow-hidden rounded-[2rem] bg-night p-10 text-cream">
              <Eyebrow className="text-gold-soft">Souvenirs</Eyebrow>
              <h3 className="font-display mt-2 text-4xl font-light">La galerie</h3>
              <p className="mt-3 max-w-sm text-cream/70">Photos de couple, préparatifs, cérémonies et soirée : nos albums s&apos;enrichiront au fil des jours.</p>
              <span className="mt-6 text-sm text-gold-soft">Entrer dans la galerie →</span>
            </Link>
          </Reveal>
          <Reveal delay={0.12} className="h-full">
            <Link href="/cadeaux" className="flex h-full min-h-80 flex-col justify-end rounded-[2rem] bg-blush/60 p-10 shadow-[inset_0_0_0_1px_rgba(109,26,54,0.12)]">
              <Eyebrow className="text-bordeaux">Cadeaux</Eyebrow>
              <h3 className="font-display mt-2 text-4xl font-light text-bordeaux">{giftsTitle}</h3>
              <span className="mt-6 text-sm text-bordeaux">En savoir plus →</span>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Appel final */}
      <section className="paper border-t border-line px-5 py-24 text-center sm:py-32">
        <Reveal>
          <p className="font-display mx-auto max-w-2xl text-4xl leading-tight font-light sm:text-5xl">
            Vous avez reçu votre invitation&nbsp;?
          </p>
          <p className="mx-auto mt-5 max-w-lg text-muted">
            Ouvrez le lien personnel reçu sur WhatsApp pour découvrir votre faire-part et confirmer votre présence.
          </p>
          <div className="mt-10"><ButtonLink href="/invitation">Consulter mon invitation</ButtonLink></div>
        </Reveal>
      </section>
    </>
  );
}
