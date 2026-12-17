import { adminFetch } from "@/lib/admin";

/** QR code (PNG) pour l'équipe, relayé avec la session (l'adresse de l'API reste côté serveur). */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Introuvable.", { status: 404, headers });
  const res = await adminFetch(`/admin/invitations/${id}/qr.png`);
  if (!res?.ok) return new Response("Indisponible.", { status: res?.status === 401 ? 401 : 404, headers });
  const out = new Headers(headers);
  out.set("Content-Type", res.headers.get("Content-Type") ?? "application/octet-stream");
  const disposition = res.headers.get("Content-Disposition");
  if (disposition) out.set("Content-Disposition", disposition);
  return new Response(await res.arrayBuffer(), { headers: out });
}
