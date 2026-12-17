import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

/** Habillage du site public (menu et pied de page). L'espace équipe a le sien. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="contenu">{children}</main>
      <Footer />
    </>
  );
}
