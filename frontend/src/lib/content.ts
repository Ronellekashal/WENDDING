/**
 * Contenus éditoriaux. Ils deviendront administrables en phase 3 ;
 * en attendant, il suffit de modifier ce fichier.
 */

/** Photos des mariés : mettre le chemin d'un fichier placé dans /public/images, ex. "/images/couple.jpg". */
export const PHOTOS: { hero: string | null; story: string | null; invitation: string | null } = {
  hero: null,
  story: null,
  invitation: null,
};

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
