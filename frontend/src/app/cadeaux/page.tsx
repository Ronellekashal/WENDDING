import type { Metadata } from "next";
import { Reveal } from "@/components/Reveal";
import { ButtonLink, Ornament } from "@/components/ui";
import { getSettings, setting } from "@/lib/api";

export const metadata: Metadata = { title: "Cadeaux" };

export default async function GiftsPage() {
  const settings = await getSettings();
  const title = setting(settings, "gifts.title", "Votre présence est notre plus beau cadeau");
  const message = setting(settings, "gifts.message", "");
  return (
    <section className="bg-blush/45 px-5 pt-40 pb-28 sm:px-8 sm:pt-48">
      <Reveal className="mx-auto max-w-3xl text-center">
        <p className="font-display text-xl italic text-bordeaux">Cadeaux</p>
        <h1 className="font-display mt-4 text-5xl leading-[1.05] font-light text-bordeaux sm:text-6xl">{title}</h1>
        <Ornament className="mx-auto mt-8 text-bordeaux/60" />
        <p className="mx-auto mt-10 max-w-xl text-[17px] text-ink/85">{message}</p>
      </Reveal>
      <Reveal delay={0.15} className="mx-auto mt-16 grid max-w-4xl gap-5 md:grid-cols-2">
        <div className="rounded-[1.75rem] bg-cream p-9">
          <h2 className="font-display text-3xl">Comment contribuer&nbsp;?</h2>
          <p className="mt-4 text-muted">
            Les modalités de contribution, sur place ou à distance, sont indiquées dans votre invitation personnelle.
          </p>
        </div>
        <div className="rounded-[1.75rem] bg-cream p-9">
          <h2 className="font-display text-3xl">Signaler un cadeau</h2>
          <p className="mt-4 text-muted">
            Vous pourrez, si vous le souhaitez, nous signaler votre cadeau depuis votre invitation. Cette information reste strictement confidentielle.
          </p>
        </div>
      </Reveal>
      <div className="mt-14 text-center"><ButtonLink href="/invitation">Ouvrir mon invitation</ButtonLink></div>
    </section>
  );
}
