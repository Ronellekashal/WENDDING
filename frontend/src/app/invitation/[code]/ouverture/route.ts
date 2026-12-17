import { cleanLink, guestApi } from "@/lib/invitation";

/** Appelé quand l'invité ouvre l'enveloppe : c'est là que l'invitation passe en « ouverte ». */
export async function POST(req: Request, { params }: { params: Promise<{ code: string }> }) {
  let k: string | undefined;
  try {
    k = ((await req.json()) as { k?: unknown }).k as string | undefined;
  } catch {
    k = undefined;
  }
  const link = typeof k === "string" ? cleanLink((await params).code, k) : null;
  if (link) await guestApi(link.code, link.k, "", true);
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
