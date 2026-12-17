import { cleanLink, guestApi } from "@/lib/invitation";

// Laisse le temps à l'API de se réveiller (hébergement gratuit).
export const maxDuration = 60;

const PRIVATE = { "Cache-Control": "no-store, private", "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer" };

/** QR code de l'invité, relayé par le site : l'adresse de l'API reste côté serveur. */
export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const link = cleanLink((await params).code, new URL(req.url).searchParams.get("k") ?? undefined);
  const res = link ? await guestApi(link.code, link.k, "/qr.svg") : null;
  if (!res?.ok) return new Response("Invitation introuvable.", { status: 404, headers: PRIVATE });
  return new Response(await res.arrayBuffer(), { headers: { ...PRIVATE, "Content-Type": "image/svg+xml" } });
}
