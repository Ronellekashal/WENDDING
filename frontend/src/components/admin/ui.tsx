import Link from "next/link";
import type { ReactNode } from "react";
import type { InvitationStatus } from "@/lib/types";

export const input =
  "min-h-11 w-full rounded-xl border border-line bg-ivory px-4 text-[15px] outline-none transition-colors placeholder:text-muted/50 focus:border-gold";
export const label = "mb-1.5 block text-sm text-muted";
export const btn = {
  solid: "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-ink px-6 text-[15px] text-cream transition-colors hover:bg-bordeaux disabled:opacity-50",
  outline: "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-ink/20 px-5 text-[15px] transition-colors hover:border-gold hover:text-gold disabled:opacity-50",
  danger: "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-bordeaux/30 px-5 text-[15px] text-bordeaux transition-colors hover:bg-bordeaux hover:text-cream disabled:opacity-50",
  whatsapp: "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#1f7a4d] px-6 text-[15px] text-white transition-colors hover:bg-[#17623d] disabled:opacity-50",
};

const STATUS_STYLE: Record<InvitationStatus, string> = {
  draft: "bg-line/60 text-muted",
  generated: "bg-gold-soft/40 text-[#6b5228]",
  sent: "bg-[#dfe8f3] text-[#2b4a6b]",
  opened: "bg-[#dcebd9] text-[#2f5a2b]",
  responded: "bg-olive/20 text-olive",
  cancelled: "bg-bordeaux/10 text-bordeaux line-through",
};

export function StatusBadge({ status, label: text }: { status: InvitationStatus; label: string }) {
  return <span className={`inline-flex rounded-full px-3 py-0.5 text-xs font-medium ${STATUS_STYLE[status]}`}>{text}</span>;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl bg-ivory p-6 shadow-[inset_0_0_0_1px_var(--color-line)] ${className}`}>{children}</div>;
}

export function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center px-5 text-center">
      <p className="font-display text-lg tracking-[0.3em] text-gold">H &amp; E</p>
      <h1 className="font-display mt-3 text-4xl font-light">{title}</h1>
      <div className="mt-5 max-w-md text-muted">{children}</div>
      <Link href="/" className="mt-8 text-sm underline underline-offset-4 hover:text-gold">Retour au site</Link>
    </div>
  );
}

export function ApiMissing() {
  return (
    <Notice title="API non configurée">
      L&apos;espace équipe a besoin du serveur des invitations. Une fois l&apos;API en ligne, ajoutez la variable
      <code className="mx-1 rounded bg-paper px-1.5">API_URL</code> dans Vercel, puis redéployez.
    </Notice>
  );
}
