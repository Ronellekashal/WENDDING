"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { cancelInvitation, markSent, regenerateLink } from "@/app/admin/actions";
import { btn } from "./ui";

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  return {
    copied,
    copy: async (what: string, text: string) => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        window.prompt("Copiez le texte :", text);
      }
      setCopied(what);
      setTimeout(() => setCopied(null), 2000);
    },
  };
}

export function whatsappMessage(greeting: string, link: string) {
  return [
    `Bonjour ${greeting},`,
    "",
    "Hervé & Esther ont la joie de vous inviter à leur mariage, le vendredi 19 février 2027 à Lubumbashi.",
    "",
    `Votre invitation personnelle : ${link}`,
    "",
    "Ce lien vous est réservé : merci de ne pas le partager.",
  ].join("\n");
}

export function InvitationActions({ id, link, phone, greeting, cancelled, sent }: {
  id: string; link: string | null; phone: string | null; greeting: string; cancelled: boolean; sent: boolean;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const { copied, copy } = useCopy();

  function run(action: (id: string) => Promise<string | null>, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return;
    setError(null);
    start(async () => {
      const err = await action(id);
      if (err) setError(err);
      router.refresh();
    });
  }

  if (cancelled) return <p className="text-bordeaux">Cette invitation est annulée : son lien et son QR code ne fonctionnent plus.</p>;
  if (!link) return <p className="text-bordeaux">Lien indisponible : générez un nouveau lien.</p>;

  const message = whatsappMessage(greeting, link);
  const wa = `https://wa.me/${phone ? phone.replace(/\D/g, "") : ""}?text=${encodeURIComponent(message)}`;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted">Lien personnel</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <code className="min-w-0 flex-1 truncate rounded-xl bg-paper px-4 py-2.5 text-sm">{link}</code>
          <button type="button" className={btn.outline} onClick={() => copy("lien", link)}>
            {copied === "lien" ? "Copié ✓" : "Copier le lien"}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <a href={wa} target="_blank" rel="noopener noreferrer" className={btn.whatsapp}
          onClick={() => { if (!sent) run(markSent); }}>
          {phone ? "Envoyer sur WhatsApp" : "Envoyer sur WhatsApp (choisir le contact)"}
        </a>
        <button type="button" className={btn.outline} onClick={() => copy("message", message)}>
          {copied === "message" ? "Message copié ✓" : "Copier le message"}
        </button>
        {!sent && (
          <button type="button" className={btn.outline} disabled={pending} onClick={() => run(markSent)}>
            Marquer comme envoyée
          </button>
        )}
      </div>

      <details className="rounded-xl bg-paper/60 px-4 py-3 text-sm">
        <summary className="cursor-pointer text-muted">Voir le message WhatsApp</summary>
        <p className="mt-3 whitespace-pre-line">{message}</p>
      </details>

      <div className="flex flex-wrap gap-3 border-t border-line pt-6">
        <button type="button" className={btn.outline} disabled={pending}
          onClick={() => run(regenerateLink, "Créer un nouveau lien ? L'ancien lien et l'ancien QR code ne fonctionneront plus : il faudra renvoyer l'invitation.")}>
          Nouveau lien
        </button>
        <button type="button" className={btn.danger} disabled={pending}
          onClick={() => run(cancelInvitation, "Annuler cette invitation ? Son lien et son QR code ne fonctionneront plus.")}>
          Annuler l&apos;invitation
        </button>
      </div>
      {error && <p role="alert" className="text-sm text-bordeaux">{error}</p>}
    </div>
  );
}
