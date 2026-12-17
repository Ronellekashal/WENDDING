"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { adminFetch, apiError, SESSION_COOKIE } from "@/lib/admin";
import type { AdminInvitation } from "@/lib/types";

export type FormState = { error?: string; email?: string } | undefined;

const str = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" && v.trim() ? v.trim() : null;
};

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = str(form, "email");
  const password = form.get("password");
  if (!email || typeof password !== "string" || !password) {
    return { error: "Renseignez votre e-mail et votre mot de passe.", email: email ?? "" };
  }
  const res = await adminFetch("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
  if (!res?.ok) return { error: await apiError(res, "Connexion impossible."), email };
  const body = (await res.json()) as { access_token: string; expires_at: string };
  (await cookies()).set(SESSION_COOKIE, body.access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    expires: new Date(body.expires_at),
  });
  redirect("/admin/invitations");
}

export async function logout(): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, "", { path: "/admin", maxAge: 0 });
  redirect("/admin/connexion");
}

export async function createInvitation(_: FormState, form: FormData): Promise<FormState> {
  const kind = str(form, "kind");
  const maxSeats = Number(form.get("max_seats"));
  const events = form.getAll("events").filter((s): s is string => typeof s === "string").map((slug) => ({
    slug, seats: Number(form.get(`seats_${slug}`)) || maxSeats,
  }));
  if (!events.length) return { error: "Choisissez au moins une cérémonie." };
  const body = {
    guest: {
      first_name: str(form, "first_name") ?? "",
      last_name: str(form, "last_name") ?? "",
      partner_first_name: kind === "couple" ? str(form, "partner_first_name") : null,
      display_name: str(form, "display_name"),
      phone: str(form, "phone"),
      email: str(form, "email"),
      side: str(form, "side") ?? "both",
      category: str(form, "category"),
      notes: str(form, "notes"),
    },
    kind,
    max_seats: maxSeats,
    personal_message: str(form, "personal_message"),
    events,
  };
  const res = await adminFetch("/admin/invitations", { method: "POST", body: JSON.stringify(body) });
  if (res?.status === 401) redirect("/admin/connexion?expiree=1");
  if (!res?.ok) return { error: await apiError(res) };
  const created = (await res.json()) as AdminInvitation;
  revalidatePath("/admin/invitations");
  redirect(`/admin/invitations/${created.id}?nouvelle=1`);
}

async function invitationAction(id: string, action: "mark-sent" | "regenerate" | "cancel"): Promise<string | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return "Invitation introuvable.";
  const res = await adminFetch(`/admin/invitations/${id}/${action}`, { method: "POST" });
  if (res?.status === 401) redirect("/admin/connexion?expiree=1");
  revalidatePath(`/admin/invitations/${id}`);
  revalidatePath("/admin/invitations");
  return res?.ok ? null : apiError(res);
}

export async function markSent(id: string) { return invitationAction(id, "mark-sent"); }
export async function regenerateLink(id: string) { return invitationAction(id, "regenerate"); }
export async function cancelInvitation(id: string) { return invitationAction(id, "cancel"); }
