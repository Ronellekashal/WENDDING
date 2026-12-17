import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InvitationActions } from "@/components/admin/InvitationActions";
import { btn, Card, Notice, StatusBadge } from "@/components/admin/ui";
import { canManageInvitations, getAdminInvitation, KIND_LABEL, requireUser, STATUS_LABEL } from "@/lib/admin";
import type { AdminInvitation } from "@/lib/types";

export const metadata: Metadata = { title: "Invitation" };

const dateTime = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lubumbashi" });
const when = (iso: string | null) => (iso ? dateTime.format(new Date(iso)) : "—");
const SIDE = { groom: "Côté Hervé", bride: "Côté Esther", both: "Les deux" } as const;

function names(i: AdminInvitation) {
  const g = i.guest;
  const couple = i.kind === "couple";
  const address = g.display_name ?? (couple
    ? g.partner_first_name ? `${g.first_name} & ${g.partner_first_name} ${g.last_name}` : `M. et Mme ${g.last_name}`
    : i.kind === "family" ? `Famille ${g.last_name}` : `${g.first_name} ${g.last_name}`);
  const greeting = couple && g.partner_first_name ? `${g.first_name} & ${g.partner_first_name}` : i.kind === "individual" ? g.first_name : address;
  return { address, greeting };
}

export default async function InvitationDetail({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ nouvelle?: string }>;
}) {
  const user = await requireUser();
  if (!canManageInvitations(user)) return <Notice title="Accès réservé">Réservé aux administrateurs et à la coordination.</Notice>;
  const { id } = await params;
  const inv = await getAdminInvitation(id);
  if (!inv) notFound();
  const { nouvelle } = await searchParams;
  const { address, greeting } = names(inv);
  const cancelled = inv.status === "cancelled";
  const base = `/admin/invitations/${inv.id}`;

  return (
    <>
      <Link href="/admin/invitations" className="text-sm text-muted hover:text-gold">← Invitations</Link>
      {nouvelle && (
        <p role="status" className="mt-4 rounded-xl bg-[#dcebd9] px-4 py-3 text-[#2f5a2b]">
          Invitation créée. Il ne reste qu&apos;à l&apos;envoyer sur WhatsApp.
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <h1 className="font-display text-4xl font-light">{address}</h1>
        <StatusBadge status={inv.status} label={STATUS_LABEL[inv.status]} />
      </div>
      <p className="mt-1 tracking-wide text-muted">{inv.code} · {KIND_LABEL[inv.kind]} · {inv.max_seats} {inv.max_seats > 1 ? "places" : "place"}</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Card>
            <h2 className="font-display text-2xl">Envoi</h2>
            <div className="mt-4">
              <InvitationActions id={inv.id} link={inv.link} phone={inv.guest.phone} greeting={greeting}
                cancelled={cancelled} sent={inv.sent_at != null} />
            </div>
          </Card>
          <Card>
            <h2 className="font-display text-2xl">Cérémonies</h2>
            <ul className="mt-3 divide-y divide-line">
              {inv.events.map((e) => (
                <li key={e.slug} className="flex justify-between py-2.5">
                  <span>{e.name}</span>
                  <span className="text-muted">{e.seats_allowed} {e.seats_allowed > 1 ? "places" : "place"}</span>
                </li>
              ))}
            </ul>
            {inv.personal_message && <p className="font-display mt-4 text-lg italic text-muted">« {inv.personal_message} »</p>}
          </Card>
        </div>

        <div className="space-y-6">
          {!cancelled && (
            <Card className="text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${base}/qr`} alt={`QR code ${inv.code}`} width={180} height={180} className="mx-auto h-44 w-44" />
              <p className="mt-2 text-sm tracking-[0.15em]">{inv.code}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <a href={`${base}/pdf`} className={btn.solid}>Faire-part PDF</a>
                <a href={`${base}/qr`} download={`qr-${inv.code}.png`} className={btn.outline}>QR code</a>
              </div>
            </Card>
          )}
          <Card>
            <h2 className="font-display text-2xl">Suivi</h2>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-muted">Créée</dt><dd>{when(inv.created_at)}</dd>
              <dt className="text-muted">Envoyée</dt><dd>{when(inv.sent_at)}</dd>
              <dt className="text-muted">1re ouverture</dt><dd>{when(inv.first_opened_at)}</dd>
              <dt className="text-muted">Dernière</dt><dd>{when(inv.last_opened_at)}</dd>
              <dt className="text-muted">Ouvertures</dt><dd>{inv.open_count}</dd>
            </dl>
          </Card>
          <Card>
            <h2 className="font-display text-2xl">Contact</h2>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-muted">WhatsApp</dt><dd>{inv.guest.phone ?? "—"}</dd>
              <dt className="text-muted">E-mail</dt><dd className="break-all">{inv.guest.email ?? "—"}</dd>
              <dt className="text-muted">Côté</dt><dd>{SIDE[inv.guest.side]}</dd>
              <dt className="text-muted">Catégorie</dt><dd>{inv.guest.category ?? "—"}</dd>
            </dl>
          </Card>
        </div>
      </div>
    </>
  );
}
