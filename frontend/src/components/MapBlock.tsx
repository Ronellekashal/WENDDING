import { mapEmbedUrl } from "@/lib/calendar";
import type { WeddingEvent } from "@/lib/types";
import { ButtonLink } from "./ui";

/** Carte + itinéraire. Affichés uniquement quand l'administration a vérifié l'emplacement. */
export function MapBlock({ event, tone = "dark" }: { event: WeddingEvent; tone?: "dark" | "light" }) {
  const embed = mapEmbedUrl(event);
  const shareUrl = event.maps_url ?? (embed ? `https://www.google.com/maps?q=${event.latitude},${event.longitude}` : null);

  if (!embed) {
    return (
      <div className={`rounded-2xl border border-dashed p-6 text-sm ${tone === "dark" ? "border-ink/20 text-muted" : "border-current/30 opacity-80"}`}>
        <p className="font-medium">{event.venue_name}</p>
        {event.address && <p>{event.address}</p>}
        <p className="mt-3">La carte et l&apos;itinéraire seront disponibles ici dès que l&apos;emplacement exact aura été vérifié.</p>
      </div>
    );
  }
  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-line">
        <iframe
          title={`Carte — ${event.venue_name}`}
          src={embed}
          className="aspect-[16/10] w-full"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {event.directions_url && (
          <ButtonLink href={event.directions_url} external variant={tone === "dark" ? "solid" : "light"}>
            Obtenir l&apos;itinéraire
          </ButtonLink>
        )}
        {shareUrl && (
          <ButtonLink href={shareUrl} external variant={tone === "dark" ? "outline" : "light"}>
            Ouvrir dans Google Maps
          </ButtonLink>
        )}
      </div>
    </div>
  );
}
