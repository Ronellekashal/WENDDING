import type { Metadata } from "next";
import { Portrait } from "@/components/Portrait";
import { Reveal } from "@/components/Reveal";
import { ButtonLink, PageHero } from "@/components/ui";
import { PHOTOS, STORY, STORY_IS_DRAFT } from "@/lib/content";

export const metadata: Metadata = { title: "Notre histoire" };

export default function StoryPage() {
  return (
    <>
      <PageHero eyebrow="Hervé & Esther" title="Notre histoire" />
      <section className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto grid max-w-6xl gap-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
          <Reveal className="mx-auto w-full max-w-sm lg:sticky lg:top-28 lg:self-start">
            <Portrait src={PHOTOS.story} />
          </Reveal>
          <ol className="relative border-l border-gold-soft pl-10">
            {STORY.map((chapter, i) => (
              <Reveal as="li" key={chapter.title} delay={i * 0.05} className="relative pb-16 last:pb-0">
                  <span className="absolute top-3 -left-[45px] h-2.5 w-2.5 rotate-45 border border-gold bg-cream" aria-hidden />
                  <h2 className="font-display text-4xl font-light">{chapter.title}</h2>
                  <p className="mt-4 max-w-xl text-[17px] text-ink/80">{chapter.text}</p>
                </Reveal>
            ))}
          </ol>
        </div>
        {STORY_IS_DRAFT && (
          <p className="mx-auto mt-16 max-w-6xl text-center text-[13px] text-muted">
            Textes provisoires, en attendant le récit des mariés.
          </p>
        )}
        <div className="mt-14 text-center"><ButtonLink href="/ceremonies">Découvrir les cérémonies</ButtonLink></div>
      </section>
    </>
  );
}
