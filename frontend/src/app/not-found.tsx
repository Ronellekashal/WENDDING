import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ButtonLink, Ornament } from "@/components/ui";

export default function NotFound() {
  return (
    <>
    <Header />
    <main id="contenu">
    <section className="paper flex min-h-[80svh] flex-col items-center justify-center px-5 pt-24 text-center">
      <p className="font-display text-xl italic text-gold">Page introuvable</p>
      <h1 className="font-display mt-4 text-5xl font-light">Ce chemin ne mène pas à la fête…</h1>
      <Ornament className="mt-8" />
      <div className="mt-10"><ButtonLink href="/">Revenir à l&apos;accueil</ButtonLink></div>
    </section>
    </main>
    <Footer />
    </>
  );
}
