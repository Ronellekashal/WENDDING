import Link from "next/link";
import { logout } from "@/app/admin/actions";
import { ApiMissing, Notice } from "@/components/admin/ui";
import { apiConfigured, ROLE_LABEL, requireUser } from "@/lib/admin";
import type { TeamUser } from "@/lib/types";

// Laisse le temps à l'API de se réveiller (hébergement gratuit).
export const maxDuration = 60;

export const dynamic = "force-dynamic";

export default async function EspaceLayout({ children }: { children: React.ReactNode }) {
  if (!apiConfigured) return <ApiMissing />;
  let user: TeamUser;
  try {
    user = await requireUser();
  } catch (e) {
    if (e instanceof Error && e.message === "API indisponible") {
      return <Notice title="Serveur indisponible">Le serveur des invitations ne répond pas. Réessayez dans un instant.</Notice>;
    }
    throw e; // redirections de Next
  }
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-ivory/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3">
          <Link href="/admin/invitations" className="flex items-baseline gap-3">
            <span className="font-display text-xl tracking-[0.2em] text-gold">H&amp;E</span>
            <span className="text-sm text-muted">Espace équipe</span>
          </Link>
          <nav className="flex gap-4 text-[15px]">
            <Link href="/admin/invitations" className="hover:text-gold">Invitations</Link>
          </nav>
          <div className="ml-auto flex items-center gap-4 text-sm">
            <span className="hidden text-muted sm:inline">{user.full_name} · {ROLE_LABEL[user.role]}</span>
            <form action={logout}>
              <button type="submit" className="underline underline-offset-4 hover:text-bordeaux">Déconnexion</button>
            </form>
          </div>
        </div>
      </header>
      <main id="contenu" className="mx-auto max-w-6xl px-5 py-10">{children}</main>
    </>
  );
}
