import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MotionProvider } from "@/components/MotionProvider";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"], weight: ["300", "400", "500"], style: ["normal", "italic"], variable: "--font-cormorant",
});
const jost = Jost({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-jost" });

/**
 * Adresse publique du site, nécessaire aux aperçus WhatsApp (og:image en URL absolue).
 * Ordre : SITE_URL (domaine définitif), puis l'adresse de production fournie par Vercel.
 */
const SITE_URL =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined) ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined) ??
  "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Hervé & Esther — 19 février 2027", template: "%s — Hervé & Esther" },
  description:
    "Le mariage d'Hervé & Esther, le vendredi 19 février 2027 à Lubumbashi : cérémonies, programme, dress code, localisation et invitation.",
  openGraph: {
    title: "Hervé & Esther — 19 février 2027",
    description: "Mariage civil, mariage religieux et soirée dansante à Lubumbashi.",
    locale: "fr_FR",
    type: "website",
    images: [{ url: "/images/og-couple.jpg", width: 1200, height: 630, alt: "Hervé & Esther" }],
  },
  twitter: { card: "summary_large_image", images: ["/images/og-couple.jpg"] },
};

export const viewport: Viewport = { themeColor: "#fbf7f2", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${cormorant.variable} ${jost.variable}`}>
      <body>
        <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-cream">
          Aller au contenu
        </a>
        <MotionProvider>
          <Header />
          <main id="contenu">{children}</main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
