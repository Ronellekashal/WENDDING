import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Espace équipe", template: "%s — Espace équipe" },
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-svh bg-cream">{children}</div>;
}
