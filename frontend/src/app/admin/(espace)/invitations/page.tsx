import type { Metadata } from "next";
import Link from "next/link";
import { btn, Card, Notice, StatusBadge } from "@/components/admin/ui";
import { canManageInvitations, KIND_LABEL, listInvitations, requireUser, STATUS_LABEL } from "@/lib/admin";
import type { AdminInvitation, InvitationStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Invitations" };

const FILTERS: { value: string; label: string; match: (s: InvitationStatus) => boolean }[] = [
  { value: "", label: "Toutes", match: (s) => s !== "cancelled" },
  { value: "a-envoyer", label: "À envoyer", match: (s) => s === "generated" || s === "draft" },
  { value: "envoyees", label: "Envoyées", match: (s) => s === "sent" },
  { value: "ouvertes", label: "Ouvertes", match: (s) => s === "opened" || s === "responded" },
  { value: "annulees", label: "Annulées", match: (s) => s === "cancelled" },
];

function guestName(i: AdminInvitation) {
  const g = i.guest;
  if (g.display_name) return g.display_name;
  if (i.kind === "couple" && g.partner_first_name) return `${g.first_name} & ${g.partner_first_name} ${g.last_name}`;
  return `${g.first_name} ${g.last_name}`;
}

function normalize(s: string) {
  return s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

export default async function InvitationsPage({ searchParams }: { searchParams: Promise<{ q?: string; statut?: string }> }) {
  const user = await requireUser();
  if (!canManageInvitations(user)) {
    return <Notice title="Accès réservé">Les invitations sont gérées par les administrateurs et la coordination.</Notice>;
  }
  const all = (await listInvitations()) ?? [];
  const { q = "", statut = "" } = await searchParams;
  const filter = FILTERS.find((f) => f.value === statut) ?? FILTERS[0];
  const needle = normalize(q.trim());
  const rows = all.filter((i) => filter.match(i.status) && (!needle ||
    normalize(`${guestName(i)} ${i.guest.first_name} ${i.guest.last_name} ${i.code} ${i.guest.category ?? ""}`).includes(needle)));

  const active = all.filter((i) => i.status !== "cancelled");
  const stats = [
    { label: "Invitations", value: active.length },
    { label: "Places", value: active.reduce((n, i) => n + i.max_seats, 0) },
    { label: "Envoyées", value: active.filter((i) => ["sent", "opened", "responded"].includes(i.status)).length },
    { label: "Ouvertes", value: active.filter((i) => ["opened", "responded"].includes(i.status)).length },
  ];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-light">Invitations</h1>
          <p className="mt-1 text-muted">Créez les invitations, puis envoyez à chacun son lien personnel.</p>
        </div>
        <Link href="/admin/invitations/nouvelle" className={btn.solid}>+ Nouvelle invitation</Link>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="!p-5">
            <dt className="text-sm text-muted">{s.label}</dt>
            <dd className="font-display mt-1 text-4xl">{s.value}</dd>
          </Card>
        ))}
      </dl>

      <form className="mt-8 flex flex-wrap gap-3" role="search">
        <input name="q" defaultValue={q} placeholder="Rechercher un nom, un code…" aria-label="Rechercher"
          className="min-h-11 min-w-0 flex-1 rounded-full border border-line bg-ivory px-5 outline-none focus:border-gold" />
        <select name="statut" defaultValue={statut} aria-label="Filtrer par statut"
          className="min-h-11 rounded-full border border-line bg-ivory px-4 outline-none focus:border-gold">
          {FILTERS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
        </select>
        <button type="submit" className={btn.outline}>Filtrer</button>
      </form>

      {rows.length === 0 ? (
        <Card className="mt-6 text-center text-muted">
          {all.length === 0 ? "Aucune invitation pour l'instant. Créez la première !" : "Aucune invitation ne correspond."}
        </Card>
      ) : (
        <ul className="mt-6 divide-y divide-line overflow-hidden rounded-2xl bg-ivory shadow-[inset_0_0_0_1px_var(--color-line)]">
          {rows.map((i) => (
            <li key={i.id}>
              <Link href={`/admin/invitations/${i.id}`}
                className="grid gap-x-6 gap-y-1 px-5 py-4 transition-colors hover:bg-paper/60 sm:grid-cols-[1.6fr_1fr_1.4fr_auto] sm:items-center">
                <div>
                  <p className="font-medium">{guestName(i)}</p>
                  <p className="text-sm tracking-wide text-muted">{i.code}{i.guest.category ? ` · ${i.guest.category}` : ""}</p>
                </div>
                <p className="text-sm">{KIND_LABEL[i.kind]} · {i.max_seats} {i.max_seats > 1 ? "places" : "place"}</p>
                <p className="text-sm text-muted">{i.events.map((e) => e.name).join(" · ")}</p>
                <div className="flex items-center gap-3 sm:justify-end">
                  {i.open_count > 0 && <span className="text-xs text-muted">{i.open_count}× ouverte</span>}
                  <StatusBadge status={i.status} label={STATUS_LABEL[i.status]} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
