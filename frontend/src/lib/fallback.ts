/** Données par défaut, identiques au seed du backend : le site reste consultable même si l'API est indisponible. */
import type { PublicSettings, WeddingEvent } from "./types";

const noMap = { location_verified: false, latitude: null, longitude: null, maps_url: null, directions_url: null };

export const FALLBACK_EVENTS: WeddingEvent[] = [
  {
    slug: "mariage-civil", kind: "civil", name: "Mariage civil", description: null,
    starts_at: "2027-02-19T10:00:00+02:00", ends_at: "2027-02-19T14:00:00+02:00",
    venue_name: "Chapiteau Shekinah", address: "Golf Météo, Lubumbashi",
    dress_code: "Rouge bordeaux, vert olive et rose pâle",
    theme: { primary: "#6D1A36", secondary: "#6B7445", accent: "#F2D7D9", background: "#FBF7F2", text: "#2B1B1F" },
    ...noMap,
  },
  {
    slug: "mariage-religieux", kind: "religious", name: "Mariage religieux", description: null,
    starts_at: "2027-02-19T12:00:00+02:00", ends_at: "2027-02-19T14:00:00+02:00",
    venue_name: "Temple Chapelle de Vainqueur", address: "Rwashi, route Kiwele, Lubumbashi",
    dress_code: "Aucun dress code imposé",
    theme: { primary: "#B8975A", secondary: "#E9DCC3", accent: "#FFFFFF", background: "#FFFDF8", text: "#2F2A26" },
    ...noMap,
  },
  {
    slug: "soiree-dansante", kind: "party", name: "Soirée dansante", description: null,
    starts_at: "2027-02-19T20:00:00+02:00", ends_at: null,
    venue_name: "Chapiteau Shekinah", address: "Golf Météo, Lubumbashi",
    dress_code: "Noir",
    theme: { primary: "#0B0B0C", secondary: "#C9A55C", accent: "#E8D9B5", background: "#0B0B0C", text: "#F5EFE3" },
    ...noMap,
  },
];

export const FALLBACK_SETTINGS: PublicSettings = {
  "wedding.couple": { first: "Hervé", second: "Esther", display: "HERVÉ & ESTHER" },
  "wedding.date": "2027-02-19",
  "wedding.tagline": "Deux cœurs, une promesse, un seul chemin.",
  "gifts.title": "Votre présence est notre plus beau cadeau",
  "gifts.message":
    "Votre présence à nos côtés est le plus précieux des présents. Pour ceux qui souhaiteraient " +
    "néanmoins nous gâter, une contribution en espèces nous aidera à bâtir notre foyer.",
  "site.memories_mode": false,
};
