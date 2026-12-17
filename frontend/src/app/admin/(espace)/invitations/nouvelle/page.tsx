import type { Metadata } from "next";
import Link from "next/link";
import { InvitationForm } from "@/components/admin/InvitationForm";
import { Notice } from "@/components/admin/ui";
import { canManageInvitations, requireUser } from "@/lib/admin";
import { getEvents } from "@/lib/api";

export const metadata: Metadata = { title: "Nouvelle invitation" };

export default async function NewInvitationPage() {
  const user = await requireUser();
  if (!canManageInvitations(user)) return <Notice title="Accès réservé">Réservé aux administrateurs et à la coordination.</Notice>;
  const events = await getEvents();
  return (
    <>
      <Link href="/admin/invitations" className="text-sm text-muted hover:text-gold">← Invitations</Link>
      <h1 className="font-display mt-3 text-4xl font-light">Nouvelle invitation</h1>
      <InvitationForm events={events} />
    </>
  );
}
