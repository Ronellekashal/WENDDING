"use client";
import Link from "next/link";
import { startTransition, useActionState, useMemo, useState } from "react";
import { createInvitation } from "@/app/admin/actions";
import { formatSlot } from "@/lib/format";
import type { InvitationKind, WeddingEvent } from "@/lib/types";
import { btn, Card, input, label } from "./ui";

const KINDS: { value: InvitationKind; label: string; hint: string }[] = [
  { value: "individual", label: "Individuelle", hint: "1 personne" },
  { value: "couple", label: "Couple", hint: "2 personnes" },
  { value: "family", label: "Famille", hint: "3 personnes ou plus" },
];

function end(e: WeddingEvent) {
  return e.ends_at ? new Date(e.ends_at).getTime() : new Date(e.starts_at).getTime() + 4 * 3600_000;
}

export function InvitationForm({ events }: { events: WeddingEvent[] }) {
  const [state, action, pending] = useActionState(createInvitation, undefined);
  const [kind, setKind] = useState<InvitationKind>("couple");
  const [familySeats, setFamilySeats] = useState(4);
  const [names, setNames] = useState({ first: "", partner: "", last: "", display: "" });
  const [chosen, setChosen] = useState<Record<string, number | null>>(
    Object.fromEntries(events.map((e) => [e.slug, null])),
  );
  const maxSeats = kind === "individual" ? 1 : kind === "couple" ? 2 : familySeats;

  const address = names.display.trim() || (
    kind === "couple"
      ? names.partner.trim() ? `${names.first.trim()} & ${names.partner.trim()} ${names.last.trim()}` : `M. et Mme ${names.last.trim()}`
      : kind === "family" ? `Famille ${names.last.trim()}` : `${names.first.trim()} ${names.last.trim()}`
  );

  const selected = events.filter((e) => chosen[e.slug] != null);
  const overlaps = useMemo(() => {
    const out: string[] = [];
    selected.forEach((a, i) => selected.slice(i + 1).forEach((b) => {
      if (new Date(a.starts_at).getTime() < end(b) && new Date(b.starts_at).getTime() < end(a)) {
        out.push(`${a.name} (${formatSlot(a.starts_at, a.ends_at)}) et ${b.name} (${formatSlot(b.starts_at, b.ends_at)})`);
      }
    }));
    return out;
  }, [selected]);

  const seatsFor = (slug: string) => Math.min(chosen[slug] ?? maxSeats, maxSeats);

  return (
    // Envoi manuel : en cas d'erreur, les champs déjà remplis ne sont pas effacés.
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_1fr]"
    >
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="max_seats" value={maxSeats} />

      <div className="space-y-6">
        <Card>
          <h2 className="font-display text-2xl">Type d&apos;invitation</h2>
          <div role="radiogroup" aria-label="Type d'invitation" className="mt-4 grid grid-cols-3 gap-3">
            {KINDS.map((k) => (
              <button key={k.value} type="button" role="radio" aria-checked={kind === k.value} onClick={() => setKind(k.value)}
                className={`rounded-xl border px-3 py-3 text-left transition-colors ${kind === k.value ? "border-gold bg-gold-soft/25" : "border-line hover:border-gold/60"}`}>
                <span className="block font-medium">{k.label}</span>
                <span className="text-xs text-muted">{k.hint}</span>
              </button>
            ))}
          </div>
          {kind === "family" && (
            <div className="mt-4 max-w-40">
              <label htmlFor="family_seats" className={label}>Nombre de places</label>
              <input id="family_seats" type="number" min={3} max={20} value={familySeats}
                onChange={(e) => setFamilySeats(Math.max(3, Math.min(20, Number(e.target.value) || 3)))} className={input} />
            </div>
          )}
        </Card>

        <Card>
          <h2 className="font-display text-2xl">Invité{kind !== "individual" ? "s" : ""}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="first_name" className={label}>Prénom *</label>
              <input id="first_name" name="first_name" required maxLength={80} className={input}
                value={names.first} onChange={(e) => setNames({ ...names, first: e.target.value })} />
            </div>
            {kind === "couple" && (
              <div>
                <label htmlFor="partner_first_name" className={label}>Prénom du conjoint</label>
                <input id="partner_first_name" name="partner_first_name" maxLength={80} className={input}
                  value={names.partner} onChange={(e) => setNames({ ...names, partner: e.target.value })} />
              </div>
            )}
            <div>
              <label htmlFor="last_name" className={label}>Nom *</label>
              <input id="last_name" name="last_name" required maxLength={80} className={input}
                value={names.last} onChange={(e) => setNames({ ...names, last: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="display_name" className={label}>Formule d&apos;adresse (facultatif)</label>
              <input id="display_name" name="display_name" maxLength={150} className={input}
                placeholder="ex. Pasteur et Mme Ilunga" value={names.display}
                onChange={(e) => setNames({ ...names, display: e.target.value })} />
              <p className="mt-1.5 text-sm text-muted">
                Sur le faire-part : <span className="font-display text-base text-ink">{address.trim() || "—"}</span>
              </p>
            </div>
            <div>
              <label htmlFor="phone" className={label}>Numéro WhatsApp</label>
              <input id="phone" name="phone" type="tel" inputMode="tel" placeholder="+243 970 000 000" className={input} />
            </div>
            <div>
              <label htmlFor="email" className={label}>E-mail</label>
              <input id="email" name="email" type="email" className={input} />
            </div>
            <div>
              <label htmlFor="side" className={label}>Côté</label>
              <select id="side" name="side" defaultValue="both" className={input}>
                <option value="both">Les deux</option>
                <option value="groom">Côté Hervé</option>
                <option value="bride">Côté Esther</option>
              </select>
            </div>
            <div>
              <label htmlFor="category" className={label}>Catégorie</label>
              <input id="category" name="category" list="categories" maxLength={50} className={input} placeholder="Famille, amis…" />
              <datalist id="categories">
                {["Famille", "Amis", "Collègues", "Église", "Voisins"].map((c) => <option key={c} value={c} />)}
              </datalist>
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <h2 className="font-display text-2xl">Cérémonies</h2>
          <ul className="mt-4 space-y-3">
            {events.map((e) => {
              const on = chosen[e.slug] != null;
              return (
                <li key={e.slug} className={`rounded-xl border p-4 transition-colors ${on ? "border-gold bg-gold-soft/15" : "border-line"}`}>
                  <label className="flex cursor-pointer items-start gap-3">
                    <input type="checkbox" name="events" value={e.slug} checked={on} className="mt-1.5 h-4 w-4 accent-[#a8834a]"
                      onChange={(ev) => setChosen({ ...chosen, [e.slug]: ev.target.checked ? maxSeats : null })} />
                    <span>
                      <span className="block font-medium">{e.name}</span>
                      <span className="text-sm text-muted">{formatSlot(e.starts_at, e.ends_at)} · {e.venue_name}</span>
                    </span>
                  </label>
                  {on && maxSeats > 1 && (
                    <div className="mt-3 flex items-center gap-3 pl-7 text-sm">
                      <label htmlFor={`seats_${e.slug}`} className="text-muted">Places</label>
                      <input id={`seats_${e.slug}`} name={`seats_${e.slug}`} type="number" min={1} max={maxSeats}
                        value={seatsFor(e.slug)} className={`${input} !min-h-9 !w-20`}
                        onChange={(ev) => setChosen({ ...chosen, [e.slug]: Math.max(1, Math.min(maxSeats, Number(ev.target.value) || 1)) })} />
                      <span className="text-muted">sur {maxSeats}</span>
                    </div>
                  )}
                  {on && maxSeats === 1 && <input type="hidden" name={`seats_${e.slug}`} value={1} />}
                </li>
              );
            })}
          </ul>
          {overlaps.length > 0 && (
            <p role="note" className="mt-4 rounded-xl bg-bordeaux/8 px-4 py-3 text-sm text-bordeaux">
              Attention, horaires qui se chevauchent : {overlaps.join(" ; ")}. L&apos;invité ne pourra pas être aux deux en entier.
            </p>
          )}
        </Card>

        <Card>
          <h2 className="font-display text-2xl">Messages</h2>
          <label htmlFor="personal_message" className={`${label} mt-4`}>Message personnel (sur le faire-part)</label>
          <textarea id="personal_message" name="personal_message" maxLength={500} rows={3} className={`${input} py-3`}
            placeholder="Nous serions si heureux de partager ce jour avec vous." />
          <label htmlFor="notes" className={`${label} mt-4`}>Notes internes (jamais visibles par l&apos;invité)</label>
          <textarea id="notes" name="notes" maxLength={2000} rows={2} className={`${input} py-3`} />
        </Card>

        <p role="alert" className="min-h-6 text-sm text-bordeaux">{state?.error}</p>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={pending || selected.length === 0} className={btn.solid}>
            {pending ? "Création…" : "Créer l'invitation"}
          </button>
          <Link href="/admin/invitations" className={btn.outline}>Annuler</Link>
        </div>
      </div>
    </form>
  );
}
