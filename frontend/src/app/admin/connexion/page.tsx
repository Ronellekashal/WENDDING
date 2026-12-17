import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { ApiMissing } from "@/components/admin/ui";
import { adminFetch, apiConfigured, sessionToken } from "@/lib/admin";

// Laisse le temps à l'API de se réveiller (hébergement gratuit).
export const maxDuration = 60;

export const metadata: Metadata = { title: "Connexion" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ expiree?: string }> }) {
  if (!apiConfigured) return <ApiMissing />;
  if (await sessionToken()) {
    const me = await adminFetch("/auth/me");
    if (me?.ok) redirect("/admin/invitations");
  }
  const { expiree } = await searchParams;
  return (
    <div className="paper flex min-h-svh items-center justify-center px-5 py-16">
      <div className="w-full max-w-sm text-center">
        <p className="font-display text-lg tracking-[0.3em] text-gold">H &amp; E</p>
        <h1 className="font-display mt-3 text-4xl font-light">Espace équipe</h1>
        <p className="mt-3 text-sm text-muted">Réservé aux mariés et à l&apos;équipe d&apos;organisation.</p>
        {expiree && <p className="mt-6 rounded-xl bg-gold-soft/30 px-4 py-3 text-sm">Votre session a expiré. Reconnectez-vous.</p>}
        <LoginForm />
      </div>
    </div>
  );
}
