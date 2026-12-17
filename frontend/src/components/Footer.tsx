import Link from "next/link";
import { NAV, PHOTO_CREDIT } from "@/lib/content";
import { Ornament } from "./ui";

export function Footer() {
  return (
    <footer className="bg-night px-5 pt-20 pb-10 text-cream">
      <div className="mx-auto max-w-5xl text-center">
        <p className="font-display text-5xl font-light sm:text-6xl">
          Hervé <span className="text-gold-soft italic">&amp;</span> Esther
        </p>
        <p className="mt-4 text-cream/70">Vendredi 19 février 2027 · Lubumbashi</p>
        <Ornament className="mx-auto mt-8 text-gold-soft" />
        <nav aria-label="Pied de page" className="mt-10">
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-cream/75">
            {NAV.map((n) => (
              <li key={n.href}><Link href={n.href} className="hover:text-gold-soft">{n.label}</Link></li>
            ))}
            <li><Link href="/invitation" className="hover:text-gold-soft">Mon invitation</Link></li>
          </ul>
        </nav>
        <p className="mt-14 text-[13px] text-cream/45">Avec tout notre amour — merci d&apos;être à nos côtés.</p>
        <p className="mt-2 text-[12px] text-cream/35">Photographies : {PHOTO_CREDIT}</p>
      </div>
    </footer>
  );
}
