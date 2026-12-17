import type { Metadata } from "next";
import { InvitationExperience } from "@/components/InvitationExperience";
import { ButtonLink, Ornament } from "@/components/ui";
import { PHOTOS } from "@/lib/content";
import { getInvitation } from "@/lib/invitation";

// Laisse le temps à l'API de se réveiller (hébergement gratuit).
export const maxDuration = 60;

export const dynamic = "force-dynamic";

// Aperçu WhatsApp volontairement générique : le nom de l'invité n'apparaît pas.
export const metadata: Metadata = {
  title: "Votre invitation",
  description: "Vous êtes invité au mariage d'Hervé & Esther, le vendredi 19 février 2027 à Lubumbashi.",
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
  openGraph: {
    title: "Hervé & Esther — Votre invitation",
    description: "Ouvrez votre faire-part personnel : vendredi 19 février 2027, Lubumbashi.",
    images: [{ url: "/images/og-couple.jpg", width: 1200, height: 630, alt: "Hervé & Esther" }],
  },
};

export default async function GuestInvitationPage({ params, searchParams }: {
  params: Promise<{ code: string }>; searchParams: Promise<{ k?: string | string[] }>;
}) {
  const { code } = await params;
  const { k } = await searchParams;
  const key = typeof k === "string" ? k : undefined;
  const result = await getInvitation(code, key);

  if (result.state === "ok" && key) {
    return <InvitationExperience invitation={result.invitation} k={key} photo={PHOTOS.invitation} />;
  }
  return <LinkProblem unavailable={result.state === "unavailable"} />;
}

function LinkProblem({ unavailable }: { unavailable: boolean }) {
  return (
    <section className="paper flex min-h-[80svh] flex-col items-center justify-center px-5 pt-28 pb-16 text-center">
      <p className="font-display text-xl italic text-gold">{unavailable ? "Un instant…" : "Invitation introuvable"}</p>
      <h1 className="font-display mt-4 max-w-2xl text-4xl leading-tight font-light sm:text-5xl">
        {unavailable ? "Votre faire-part n'est pas disponible pour le moment" : "Ce lien ne permet pas d'ouvrir une invitation"}
      </h1>
      <Ornament className="mt-8" />
      <p className="mt-8 max-w-lg text-muted">
        {unavailable
          ? "Merci de réessayer dans quelques minutes. Votre lien reste valable."
          : "Vérifiez que vous avez ouvert le lien complet reçu sur WhatsApp, sans le modifier. S'il a été renouvelé, seul le plus récent fonctionne. En cas de doute, contactez la famille qui vous a invité."}
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/">Découvrir le site du mariage</ButtonLink>
        <ButtonLink href="/programme" variant="outline">Le programme</ButtonLink>
      </div>
    </section>
  );
}
