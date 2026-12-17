import type { Metadata } from "next";
import { PhotoGallery } from "@/components/PhotoGallery";
import { Reveal } from "@/components/Reveal";
import { Eyebrow, PageHero } from "@/components/ui";
import { COUPLE_ALBUMS, PHOTO_CREDIT } from "@/lib/content";

export const metadata: Metadata = { title: "Galerie" };

const UPCOMING = [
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
        intro="Notre séance photo de couple, en attendant les albums du grand jour. Touchez une photo pour l'agrandir et la télécharger."
      />

      {/* Sommaire des albums */}
      <nav aria-label="Albums" className="px-5 pt-12 sm:px-8">
        <ul className="mx-auto flex max-w-6xl flex-wrap justify-center gap-3">
          {COUPLE_ALBUMS.map((a) => (
            <li key={a.slug}>
              <a href={`#${a.slug}`} className="inline-block rounded-full border border-line px-5 py-2 text-sm hover:border-gold hover:text-gold">
                {a.title} <span className="text-muted">· {a.photos.length}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {COUPLE_ALBUMS.map((album) => (
        <section key={album.slug} id={album.slug} className="scroll-mt-24 px-3 py-14 sm:px-8 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <Reveal className="mb-10 text-center">
              <Eyebrow>Photos de couple</Eyebrow>
              <h2 className="font-display mt-3 text-5xl font-light sm:text-6xl">{album.title}</h2>
              <p className="mt-3 text-muted">{album.subtitle}</p>
            </Reveal>
            <PhotoGallery photos={album.photos} title={album.title} />
          </div>
        </section>
      ))}

      <p className="px-5 text-center text-[13px] text-muted">Photographies : {PHOTO_CREDIT}</p>

      <section className="px-5 py-20 sm:px-8 sm:py-28">
        <Reveal className="mb-10 text-center">
          <Eyebrow>Après le 19 février 2027</Eyebrow>
          <h2 className="font-display mt-3 text-4xl font-light sm:text-5xl">Les albums à venir</h2>
        </Reveal>
        <ul className="mx-auto grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {UPCOMING.map((a, i) => (
            <Reveal as="li" key={a.title} delay={i * 0.06} className={`flex aspect-[4/3] flex-col justify-end rounded-[1.75rem] p-8 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] ${a.tone}`}>
              <h3 className="font-display text-3xl font-light">{a.title}</h3>
              <p className="mt-1 text-sm opacity-70">Bientôt disponible</p>
            </Reveal>
          ))}
        </ul>
      </section>
    </>
  );
}
