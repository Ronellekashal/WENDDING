/**
 * Contenus éditoriaux. Ils deviendront administrables en phase 3 ;
 * en attendant, il suffit de modifier ce fichier.
 */

/** Photos des mariés (fichiers dans /public/images). Mettre null pour revenir à l'illustration. */
export const PHOTOS: { hero: string | null; story: string | null; invitation: string | null; wide: string | null } = {
  hero: "/images/couple/23.jpg",
  story: "/images/couple/43.jpg",
  invitation: "/images/couple/20.jpg",
  wide: "/images/couple/37.jpg",
};

export const PHOTO_CREDIT = "Nocello Immagine";

export type GalleryPhoto = { src: string; thumb: string; width: number; height: number; alt: string };
export type Album = { slug: string; title: string; subtitle: string; photos: GalleryPhoto[] };

/** Numéros des photos au format paysage ; toutes les autres sont en portrait (2:3). */
const LANDSCAPE = new Set([1, 30, 31, 37, 38, 39, 40]);

/** Esther seule (41) a un format un peu plus étroit. */
const SIZES: Record<number, [number, number]> = { 41: [1039, 1600] };

function photos(numbers: number[], label: string): GalleryPhoto[] {
  return numbers.map((n, i) => {
    const id = String(n).padStart(2, "0");
    const [width, height] = SIZES[n] ?? (LANDSCAPE.has(n) ? [1600, 1067] : [1067, 1600]);
    return {
      src: `/images/couple/${id}.jpg`,
      thumb: `/images/couple/thumbs/${id}.jpg`,
      width,
      height,
      alt: `Hervé & Esther — ${label}, photo ${i + 1} sur ${numbers.length}`,
    };
  });
}

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** Albums de la séance photo du couple. */
export const COUPLE_ALBUMS: Album[] = [
  { slug: "en-noir", title: "En noir", subtitle: "Une rose, un escalier, et nous deux.", photos: photos([...range(21, 40), 41], "séance en noir") },
  { slug: "en-blanc", title: "En blanc", subtitle: "Complicité, rires et tendresse.", photos: photos([...range(1, 20), ...range(42, 45)], "séance en blanc") },
];

export const STORY_IS_DRAFT = true;

export const STORY = [
  {
    title: "Notre rencontre",
    text: "Il y a eu un premier regard, puis une première conversation qui ne voulait plus finir. Sans le savoir encore, nous venions de commencer notre plus belle histoire.",
  },
  {
    title: "Notre histoire",
    text: "Au fil des saisons, nous avons appris à nous connaître, à rire des mêmes choses et à traverser ensemble les jours plus difficiles. Chaque étape nous a rapprochés.",
  },
  {
    title: "Nos moments importants",
    text: "Des voyages, des fêtes de famille, des projets partagés et mille petits instants du quotidien : ce sont eux qui ont tissé, fil après fil, notre complicité.",
  },
  {
    title: "Notre engagement",
    text: "Un jour, la question a été posée, et la réponse était une évidence. Entourés de nos familles, nous avons décidé d'unir nos vies.",
  },
  {
    title: "Notre mariage",
    text: "Le vendredi 19 février 2027, à Lubumbashi, nous dirons « oui ». Votre présence rendra ce jour encore plus précieux.",
  },
];

export const NAV = [
  { href: "/", label: "Accueil" },
  { href: "/notre-histoire", label: "Notre histoire" },
  { href: "/ceremonies", label: "Les cérémonies" },
  { href: "/programme", label: "Programme" },
  { href: "/dress-code", label: "Dress code" },
  { href: "/localisation", label: "Localisation" },
  { href: "/galerie", label: "Galerie" },
  { href: "/livre-d-or", label: "Livre d'or" },
  { href: "/cadeaux", label: "Cadeaux" },
];

/** Nuancier affiché pour chaque dress code. */
export const DRESS_PALETTES: Record<string, { name: string; hex: string }[]> = {
  civil: [
    { name: "Rouge bordeaux", hex: "#6D1A36" },
    { name: "Vert olive", hex: "#6B7445" },
    { name: "Rose pâle", hex: "#F2D7D9" },
  ],
  religious: [],
  party: [{ name: "Noir", hex: "#0B0B0C" }],
};
