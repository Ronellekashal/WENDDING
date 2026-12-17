"use client";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AddAllToCalendar, CalendarButtons } from "@/components/CalendarButtons";
import { eventLook, MOMENTS } from "@/components/EventCard";
import { Portrait } from "@/components/Portrait";
import { Ornament } from "@/components/ui";
import { formatLongDate, formatSlot } from "@/lib/format";
import type { GuestInvitation } from "@/lib/types";

type Phase = "closed" | "opening" | "open";
const EASE = [0.22, 1, 0.36, 1] as const;

/** Enveloppe scellée qui s'ouvre sur le faire-part personnel de l'invité. */
export function InvitationExperience({ invitation, k, photo }: {
  invitation: GuestInvitation; k: string; photo: string | null;
}) {
  const [phase, setPhase] = useState<Phase>("closed");
  const reduce = useReducedMotion();
  const storageKey = `he2027-ouverte-${invitation.code}`;

  // Déjà ouverte dans cet onglet : on revient directement au faire-part.
  useEffect(() => {
    try {
      if (sessionStorage.getItem(storageKey)) setPhase("open");
    } catch { /* navigation privée */ }
  }, [storageKey]);

  function open() {
    if (phase !== "closed") return;
    try { sessionStorage.setItem(storageKey, "1"); } catch { /* navigation privée */ }
    fetch(`/invitation/${invitation.code}/ouverture`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ k }), keepalive: true,
    }).catch(() => {});
    if (reduce) return setPhase("open");
    setPhase("opening");
    setTimeout(() => {
      setPhase("open");
      window.scrollTo({ top: 0 });
    }, 2300);
  }

  return (
    <AnimatePresence mode="wait">
      {phase !== "open" ? (
        <motion.section
          key="enveloppe"
          exit={{ opacity: 0, scale: 1.04, filter: "blur(6px)" }}
          transition={{ duration: 0.6, ease: EASE }}
          className="paper flex min-h-svh flex-col items-center justify-center px-5 pt-28 pb-16 text-center"
        >
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE }}
            className="font-display text-xl italic text-gold">
            Une invitation pour
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.1, ease: EASE }}
            className="font-display mt-2 max-w-xl text-4xl leading-tight font-light sm:text-5xl">
            {invitation.display_name}
          </motion.h1>
          <Envelope phase={phase} onOpen={open} />
          <motion.div animate={{ opacity: phase === "closed" ? 1 : 0 }} transition={{ duration: 0.4 }} className="mt-10">
            <button type="button" onClick={open} disabled={phase !== "closed"}
              className="min-h-12 rounded-full bg-ink px-8 text-[15px] tracking-wide text-cream transition-colors hover:bg-bordeaux">
              Ouvrir mon invitation
            </button>
            <p className="mt-4 text-sm text-muted">ou touchez le sceau</p>
          </motion.div>
        </motion.section>
      ) : (
        <motion.div key="faire-part" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, ease: EASE }}>
          <Letter invitation={invitation} k={k} photo={photo} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Envelope({ phase, onOpen }: { phase: Phase; onOpen: () => void }) {
  const opening = phase === "opening";
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotate: -2 }}
      animate={{ opacity: 1, y: opening ? 60 : 0, rotate: opening ? 0 : -2 }}
      transition={{ duration: opening ? 0.9 : 1.1, delay: opening ? 0.9 : 0.25, ease: EASE }}
      className="relative mt-24 w-[min(86vw,440px)] [perspective:1400px]"
    >
      <div className="relative aspect-[3/2]">
        {/* Dos de l'enveloppe */}
        <div className="absolute inset-0 rounded-md bg-[#eadccb] shadow-[0_40px_70px_-30px_rgba(60,40,20,0.55)]" />

        {/* Carte à l'intérieur, qui sort à l'ouverture */}
        <motion.div
          aria-hidden
          initial={false}
          animate={{ y: opening ? "-62%" : "0%" }}
          transition={{ duration: 1, delay: 0.75, ease: EASE }}
          className="absolute inset-x-[6%] top-[5%] bottom-[6%] flex flex-col items-center justify-start rounded-sm bg-ivory pt-[7%] shadow-[0_2px_10px_rgba(60,40,20,0.12)]"
          style={{ zIndex: 2 }}
        >
          <span className="font-display text-sm tracking-[0.3em] text-gold">H &amp; E</span>
          <span className="font-display mt-1 text-2xl sm:text-3xl">Hervé &amp; Esther</span>
          <span className="mt-1 text-[11px] tracking-wide text-muted">19 février 2027 · Lubumbashi</span>
        </motion.div>

        {/* Poche avant (rabats latéraux et rabat du bas) */}
        <svg viewBox="0 0 300 200" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" style={{ zIndex: 3 }} aria-hidden>
          <path d="M0 0 L150 112 L0 200Z" fill="#f1e5d6" />
          <path d="M300 0 L150 112 L300 200Z" fill="#efe1d0" />
          <path d="M0 200 L150 92 L300 200Z" fill="#f6ece0" />
          <path d="M0 200 L150 92 L300 200" fill="none" stroke="#e0cdb6" strokeWidth="0.6" />
        </svg>

        {/* Rabat du haut, qui pivote */}
        <motion.div
          initial={false}
          animate={{ rotateX: opening ? 180 : 0 }}
          transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}
          className="absolute inset-x-0 top-0 h-[62%] origin-top [transform-style:preserve-3d]"
          style={{ zIndex: opening ? 1 : 4 }}
        >
          <svg viewBox="0 0 300 124" preserveAspectRatio="none" className="h-full w-full drop-shadow-[0_6px_6px_rgba(60,40,20,0.12)] [backface-visibility:hidden]" aria-hidden>
            <path d="M0 0 H300 L158 118 Q150 124 142 118Z" fill="#e8d8c4" />
          </svg>
          {/* Intérieur du rabat, visible une fois ouvert */}
          <svg viewBox="0 0 300 124" preserveAspectRatio="none" className="absolute inset-0 h-full w-full [backface-visibility:hidden] [transform:rotateX(180deg)]" aria-hidden>
            <path d="M0 0 H300 L158 118 Q150 124 142 118Z" fill="#dcc8ae" />
          </svg>
        </motion.div>

        {/* Sceau de cire */}
        <motion.button
          type="button"
          onClick={onOpen}
          disabled={phase !== "closed"}
          aria-label="Ouvrir l'invitation"
          animate={opening ? { scale: 0.4, opacity: 0 } : { scale: [1, 1.05, 1] }}
          transition={opening ? { duration: 0.35 } : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[62%] left-1/2 grid h-[22%] min-h-14 w-auto -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full"
          style={{ zIndex: 5, aspectRatio: "1" }}
        >
          <svg viewBox="0 0 80 80" className="h-full w-full drop-shadow-[0_6px_10px_rgba(80,10,30,0.35)]" aria-hidden>
            <path d="M40 2c6 0 8 4 13 5s10-1 13 4 0 9 3 14 7 7 7 13-5 9-6 14 2 10-3 14-9 1-13 4-6 8-12 8-8-4-13-5-10 1-13-4 0-9-3-14-7-7-7-13 5-9 6-14-2-10 3-14 9-1 13-4 6-8 12-8z" fill="#6d1a36" />
            <circle cx="40" cy="40" r="25" fill="none" stroke="#8f3352" strokeWidth="1.4" />
            <text x="40" y="47" textAnchor="middle" fontFamily="var(--font-cormorant), Georgia, serif" fontSize="21" fill="#e8d9b5">H&amp;E</text>
          </svg>
        </motion.button>
      </div>
    </motion.div>
  );
}

function seatsLabel(seats: number, couple: boolean): string {
  if (couple && seats === 2) return "Valable pour vous deux";
  return seats === 1 ? "Valable pour 1 personne" : `Valable pour ${seats} personnes`;
}

function Letter({ invitation, k, photo }: { invitation: GuestInvitation; k: string; photo: string | null }) {
  const q = `k=${encodeURIComponent(k)}`;
  const base = `/invitation/${invitation.code}`;
  const couple = invitation.kind === "couple";
  const first = invitation.events[0];

  return (
    <>
      <section className="paper px-5 pt-32 pb-20 sm:px-8 sm:pt-40">
        <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="text-center lg:text-left">
            <p className="font-display text-xl italic text-gold">Invitation personnelle</p>
            <h1 className="font-display mt-4 text-6xl leading-[1] font-light sm:text-7xl">Hervé &amp; Esther</h1>
            <p className="font-display mt-4 text-2xl italic text-muted">ont la joie de vous convier à leur mariage</p>
            <Ornament className="mx-auto mt-8 lg:mx-0" />
            <p className="font-display mt-8 text-3xl">{invitation.greeting},</p>
            {invitation.personal_message && (
              <p className="font-display mx-auto mt-4 max-w-lg text-xl leading-relaxed italic text-ink/80 lg:mx-0">
                {invitation.personal_message}
              </p>
            )}
            {first && (
              <p className="mt-8 text-sm tracking-[0.2em] text-muted uppercase">
                {formatLongDate(first.starts_at)} · Lubumbashi
              </p>
            )}
          </div>
          <Portrait src={photo} className="mx-auto w-full max-w-sm" position="50% 30%" priority />
        </div>
      </section>

      <section className="px-5 py-20 sm:px-8" aria-labelledby="vos-ceremonies">
        <div className="mx-auto max-w-6xl">
          <h2 id="vos-ceremonies" className="font-display text-center text-4xl font-light sm:text-5xl">
            {invitation.events.length > 1 ? "Vos cérémonies" : "Votre cérémonie"}
          </h2>
          <ul className={`mt-12 grid gap-6 ${invitation.events.length > 2 ? "lg:grid-cols-3" : invitation.events.length === 2 ? "md:grid-cols-2" : "mx-auto max-w-lg"}`}>
            {invitation.events.map((e) => {
              const look = eventLook(e);
              return (
                <li key={e.slug} className="flex flex-col rounded-[2rem] p-8 sm:p-9"
                  style={{ background: look.bg, color: look.fg, boxShadow: `inset 0 0 0 1px ${look.line}` }}>
                  <p className="font-display text-xl italic opacity-75">{MOMENTS[e.kind]}</p>
                  <h3 className="font-display mt-2 text-3xl leading-tight">{e.name}</h3>
                  <p className="mt-2 text-lg" style={{ color: look.accent }}>{formatSlot(e.starts_at, e.ends_at)}</p>
                  <div className="my-6 h-px" style={{ background: look.line }} />
                  <p className="font-medium">{e.venue_name}</p>
                  {e.address && <p className="opacity-80">{e.address}</p>}
                  {e.dress_code && <p className="mt-4 text-sm"><span className="opacity-70">Tenue : </span>{e.dress_code}</p>}
                  <p className="font-display mt-5 text-xl italic" style={{ color: look.accent }}>{seatsLabel(e.seats_allowed, couple)}</p>
                  <div className="mt-auto flex flex-col gap-3 pt-8">
                    {e.directions_url && (
                      <a href={e.directions_url} target="_blank" rel="noopener noreferrer" className="text-sm underline underline-offset-4 opacity-85 hover:opacity-100">
                        Itinéraire
                      </a>
                    )}
                    <CalendarButtons event={e} tone={e.kind === "religious" ? "dark" : "light"} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="paper border-t border-line px-5 py-20 sm:px-8" aria-labelledby="mon-qr">
        <div className="mx-auto grid max-w-5xl items-center gap-12 md:grid-cols-[auto_1fr]">
          <div className="mx-auto rounded-[1.75rem] bg-ivory p-6 text-center shadow-[inset_0_0_0_1px_var(--color-line),0_30px_60px_-40px_rgba(60,40,20,0.5)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${base}/qr?${q}`} alt={`QR code de l'invitation ${invitation.code}`} width={208} height={208} className="h-52 w-52" />
            <p className="mt-3 font-medium tracking-[0.15em]">{invitation.code}</p>
          </div>
          <div className="text-center md:text-left">
            <h2 id="mon-qr" className="font-display text-4xl font-light">Votre QR code d&apos;accès</h2>
            <p className="mt-4 max-w-lg text-muted md:mx-0 mx-auto">
              À présenter à l&apos;accueil le jour J, sur votre téléphone ou imprimé. Il vous est personnel : merci de ne pas partager ce lien.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
              <a href={`${base}/pdf?${q}`} className="inline-flex min-h-12 items-center rounded-full bg-ink px-7 text-[15px] text-cream transition-colors hover:bg-bordeaux">
                Télécharger le faire-part (PDF)
              </a>
              <AddAllToCalendar events={invitation.events} />
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-20 text-center sm:px-8" aria-labelledby="rsvp">
        <h2 id="rsvp" className="font-display text-4xl font-light">Confirmer ma présence</h2>
        <p className="mx-auto mt-4 max-w-lg text-muted">
          La confirmation de présence ouvrira très bientôt, sur cette même page. Gardez précieusement ce lien.
        </p>
        <button type="button" disabled className="mt-8 min-h-12 cursor-not-allowed rounded-full border border-line px-7 text-[15px] text-muted">
          Bientôt disponible
        </button>
        <p className="mt-12 text-sm text-muted">
          En attendant : <Link href="/programme" className="underline underline-offset-4 hover:text-gold">le programme</Link>
          {" · "}<Link href="/dress-code" className="underline underline-offset-4 hover:text-gold">les tenues</Link>
          {" · "}<Link href="/localisation" className="underline underline-offset-4 hover:text-gold">les lieux</Link>
        </p>
      </section>
    </>
  );
}
