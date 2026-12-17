import type { Metadata } from "next";
import { InvitationLookup } from "@/components/InvitationLookup";
import { Reveal } from "@/components/Reveal";
import { Ornament } from "@/components/ui";

export const metadata: Metadata = { title: "Mon invitation" };

const STEPS = [
  { t: "Ouvrez le lien", d: "Votre invitation personnelle vous parvient par WhatsApp, avec un lien qui n'appartient qu'à vous." },
  { t: "Découvrez votre faire-part", d: "Les cérémonies auxquelles vous êtes convié, les horaires, les lieux et les tenues." },
  { t: "Confirmez votre présence", d: "Choisissez vos cérémonies, le nombre de personnes autorisées et votre boisson pour la soirée." },
  { t: "Présentez votre QR code", d: "À l'entrée, votre QR code personnel suffit pour être accueilli." },
];

export default function InvitationPage() {
  return (
    <section className="paper px-5 pt-40 pb-28 sm:px-8 sm:pt-48">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="font-display text-xl italic text-gold">Espace invité</p>
        <h1 className="font-display mt-4 text-5xl leading-[1.05] font-light sm:text-6xl">Mon invitation</h1>
        <Ornament className="mx-auto mt-8" />
        <p className="mx-auto mt-8 max-w-lg text-muted">
          Le site est ouvert à tous. La confirmation de présence, elle, est réservée aux personnes munies d&apos;une invitation.
        </p>
        <InvitationLookup />
      </Reveal>
      <ol className="mx-auto mt-16 grid max-w-5xl gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s, i) => (
          <Reveal as="li" key={s.t} delay={i * 0.08} className="h-full rounded-[1.5rem] bg-ivory p-7 shadow-[inset_0_0_0_1px_var(--color-line)]">
              <p className="font-display text-2xl text-gold italic">{i + 1}.</p>
              <h2 className="font-display mt-2 text-2xl">{s.t}</h2>
              <p className="mt-2 text-[15px] text-muted">{s.d}</p>
            </Reveal>
        ))}
      </ol>
    </section>
  );
}
