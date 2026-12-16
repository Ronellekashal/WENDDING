"use client";
import { useEffect, useState } from "react";

const UNITS = [
  { key: "d", label: "jours", ms: 86_400_000 },
  { key: "h", label: "heures", ms: 3_600_000 },
  { key: "m", label: "minutes", ms: 60_000 },
  { key: "s", label: "secondes", ms: 1000 },
] as const;

function split(diff: number) {
  let rest = Math.max(0, diff);
  return UNITS.map((u) => {
    const v = Math.floor(rest / u.ms);
    rest -= v * u.ms;
    return { ...u, value: v };
  });
}

export function Countdown({ target, tone = "dark" }: { target: string; tone?: "dark" | "light" }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const end = new Date(target).getTime();
  const ink = tone === "dark" ? "text-ink" : "text-cream";
  const sub = tone === "dark" ? "text-muted" : "text-cream/70";

  if (now !== null && now >= end) {
    return <p className={`font-display text-3xl italic ${ink}`}>C&apos;est aujourd&apos;hui que tout commence.</p>;
  }
  const parts = split(now === null ? 0 : end - now);
  return (
    <div className="flex gap-6 sm:gap-9" role="timer" aria-label="Compte à rebours jusqu'au mariage">
      {parts.map((p) => (
        <div key={p.key} className="text-center">
          <div className={`font-display text-4xl leading-none font-light tabular-nums sm:text-5xl ${ink}`}>
            {now === null ? "–" : String(p.value).padStart(p.key === "d" ? 1 : 2, "0")}
          </div>
          <div className={`mt-2 text-[13px] tracking-wide ${sub}`}>{p.label}</div>
        </div>
      ))}
    </div>
  );
}
