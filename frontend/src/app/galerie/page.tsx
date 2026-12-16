import type { Metadata } from "next";
import { Reveal } from "@/components/Reveal";
import { PageHero } from "@/components/ui";

export const metadata: Metadata = { title: "Galerie" };

const ALBUMS = [
  { title: "Photos de couple", tone: "bg-blush/70" },
  { title: "Préparatifs", tone: "bg-paper" },
  { title: "Mariage civil", tone: "bg-bordeaux text-blush" },
  { title: "Mariage religieux", tone: "bg-ivory" },
  { title: "Soirée dansante", tone: "bg-night text-champagne" },
  { title: "Vidéos", tone: "bg-olive/80 text-cream" },
];

export default function GalleryPage() {
  return (
    <>
      <PageHero
        eyebrow="Nos souvenirs"
        title="La galerie"
        intro="Les albums s'ouvriront au fil des préparatifs et après le mariage. Les invités pourront y consulter et télécharger les photos."
      />
      <section className="px-5 py-20 sm:px-8 sm:py-28">
        <ul className="mx-auto grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ALBUMS.map((a, i) => (
            <Reveal as="li" key={a.title} delay={i * 0.06} className={`flex aspect-[4/3] flex-col justify-end rounded-[1.75rem] p-8 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] ${a.tone}`}>
                <h2 className="font-display text-3xl font-light">{a.title}</h2>
                <p className="mt-1 text-sm opacity-70">Bientôt disponible</p>
            </Reveal>
          ))}
        </ul>
      </section>
    </>
  );
}
