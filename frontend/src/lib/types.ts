export type EventKind = "civil" | "religious" | "party";

export type Theme = {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
};

export type WeddingEvent = {
  slug: string;
  kind: EventKind;
  name: string;
  description: string | null;
  starts_at: string; // ISO, heure de Lubumbashi (+02:00)
  ends_at: string | null; // null = « à partir de »
  venue_name: string;
  address: string | null;
  dress_code: string | null;
  theme: Theme;
  location_verified: boolean;
  latitude: string | number | null;
  longitude: string | number | null;
  maps_url: string | null;
  directions_url: string | null;
};

export type PublicSettings = Record<string, unknown>;

export type InvitationKind = "individual" | "couple" | "family";

/** Faire-part personnel tel que l'invité le voit (jamais de téléphone ni de notes). */
export type GuestInvitation = {
  code: string;
  display_name: string;
  first_name: string;
  greeting: string;
  kind: InvitationKind;
  max_seats: number;
  personal_message: string | null;
  events: (WeddingEvent & { seats_allowed: number })[];
};
