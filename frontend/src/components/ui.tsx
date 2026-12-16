import Link from "next/link";
import type { ReactNode } from "react";

type BtnProps = { href: string; children: ReactNode; variant?: "solid" | "outline" | "light"; external?: boolean };

const styles = {
  solid: "bg-ink text-cream hover:bg-bordeaux",
  outline: "border border-ink/25 text-ink hover:border-gold hover:text-gold",
  light: "border border-current/40 hover:bg-white/10",
};

export function ButtonLink({ href, children, variant = "solid", external }: BtnProps) {
  const cls = `inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 text-[15px] tracking-wide transition-colors duration-300 ${styles[variant]}`;
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>{children}</a>
  ) : (
    <Link href={href} className={cls}>{children}</Link>
  );
}

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`font-display text-lg italic text-gold ${className}`}>{children}</p>;
}

export function SectionTitle({ eyebrow, title, intro, center = true }: {
  eyebrow?: string; title: ReactNode; intro?: ReactNode; center?: boolean;
}) {
  return (
    <div className={`mb-12 max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
      {eyebrow && <Eyebrow className="mb-3">{eyebrow}</Eyebrow>}
      <h2 className="font-display text-4xl leading-[1.08] font-light sm:text-5xl">{title}</h2>
      {intro && <p className="mt-5 text-muted">{intro}</p>}
    </div>
  );
}

export function Ornament({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 12" className={`h-3 w-28 text-gold ${className}`} aria-hidden>
      <path d="M0 6h48M72 6h48" stroke="currentColor" strokeWidth="0.8" />
      <path d="M60 1l5 5-5 5-5-5z" fill="none" stroke="currentColor" strokeWidth="0.8" />
      <circle cx="60" cy="6" r="1.2" fill="currentColor" />
    </svg>
  );
}

export function PageHero({ eyebrow, title, intro }: { eyebrow: string; title: ReactNode; intro?: ReactNode }) {
  return (
    <section className="paper border-b border-line px-5 pt-36 pb-16 text-center sm:pt-44 sm:pb-20">
      <Eyebrow className="mb-4">{eyebrow}</Eyebrow>
      <h1 className="font-display mx-auto max-w-3xl text-5xl leading-[1.04] font-light sm:text-6xl">{title}</h1>
      <Ornament className="mx-auto mt-8" />
      {intro && <p className="mx-auto mt-8 max-w-xl text-muted">{intro}</p>}
    </section>
  );
}
