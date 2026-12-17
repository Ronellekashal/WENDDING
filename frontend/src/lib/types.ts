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

// --- Espace équipe ---------------------------------------------------------

export type TeamRole = "admin" | "coordinator" | "reception" | "photographer";
export type TeamUser = { id: string; email: string; full_name: string; role: TeamRole };

export type InvitationStatus = "draft" | "generated" | "sent" | "opened" | "responded" | "cancelled";
export type GuestSide = "groom" | "bride" | "both";

export type AdminInvitation = {
  id: string;
  code: string;
  status: InvitationStatus;
  kind: InvitationKind;
  max_seats: number;
  personal_message: string | null;
  guest: {
    first_name: string;
    last_name: string;
    partner_first_name: string | null;
    display_name: string | null;
    phone: string | null;
    email: string | null;
    side: GuestSide;
    category: string | null;
  };
  events: { slug: string; name: string; seats_allowed: number }[];
  link: string | null;
  open_count: number;
  sent_at: string | null;
  first_opened_at: string | null;
  last_opened_at: string | null;
  created_at: string;
};
