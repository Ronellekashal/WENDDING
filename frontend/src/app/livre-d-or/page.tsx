import type { Metadata } from "next";
import { Reveal } from "@/components/Reveal";
import { ButtonLink, PageHero } from "@/components/ui";

export const metadata: Metadata = { title: "Livre d'or" };

const KINDS = ["Félicitations", "Bénédictions", "Conseils", "Messages personnels"];

export default function GuestbookPage() {
  return (
    <>
      <PageHero
        eyebrow="Vos mots pour nous"
        title="Le livre d'or"
        intro="Félicitations, bénédictions, conseils ou simples mots d'amour : chaque message sera publié après relecture par les mariés."
      />
      <section className="px-5 py-20 text-center sm:px-8 sm:py-28">
        <Reveal>
          <ul className="flex flex-wrap justify-center gap-3">
            {KINDS.map((k) => (
              <li key={k} className="rounded-full border border-line px-5 py-2 text-sm">{k}</li>
            ))}
          </ul>
          <p className="font-display mx-auto mt-16 max-w-xl text-3xl font-light italic text-ink/70">
            Les premiers messages apparaîtront ici.
          </p>
          <p className="mx-auto mt-6 max-w-md text-muted">
            Pour écrire dans le livre d&apos;or, ouvrez votre invitation personnelle.
          </p>
          <div className="mt-10"><ButtonLink href="/invitation">Laisser un message</ButtonLink></div>
        </Reveal>
      </section>
    </>
  );
}
