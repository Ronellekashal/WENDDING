"use client";
import { motion } from "framer-motion";
import { WEDDING_START } from "@/lib/format";
import { Countdown } from "./Countdown";
import { Portrait } from "./Portrait";
import { ButtonLink } from "./ui";

const ease = [0.22, 1, 0.36, 1] as const;
const up = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1.1, delay, ease },
});

export function Hero({ tagline, photo }: { tagline: string; photo: string | null }) {
  return (
    <section className="paper relative overflow-hidden px-5 pt-28 pb-20 sm:px-8 sm:pt-32 lg:min-h-svh lg:pb-12">
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
        <div className="text-center lg:text-left">
          <motion.p {...up(0.1)} className="text-[15px] tracking-wide text-muted">
            Vendredi 19 février 2027 · Lubumbashi
          </motion.p>
          <motion.h1 {...up(0.25)} className="font-display mt-6 text-[clamp(4rem,11vw,9.5rem)] leading-[0.92] font-light">
            Hervé
            <span className="block pl-[0.15em] lg:pl-[0.6em]">
              <span className="text-gold italic">&amp;</span> Esther
            </span>
          </motion.h1>
          <motion.p {...up(0.45)} className="font-display mx-auto mt-8 max-w-md text-2xl leading-snug italic text-ink/80 lg:mx-0">
            {tagline}
          </motion.p>
          <motion.div {...up(0.6)} className="mt-10 flex justify-center lg:justify-start">
            <Countdown target={WEDDING_START} />
          </motion.div>
          <motion.div {...up(0.75)} className="mt-11 flex flex-wrap justify-center gap-3 lg:justify-start">
            <ButtonLink href="/invitation">Consulter mon invitation</ButtonLink>
            <ButtonLink href="/notre-histoire" variant="outline">Découvrir notre histoire</ButtonLink>
            <ButtonLink href="/programme" variant="outline">Voir le programme</ButtonLink>
          </motion.div>
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.4, delay: 0.2, ease }}
          className="mx-auto w-full max-w-[420px] lg:max-w-[480px]"
        >
          <div className="animate-float">
            <Portrait src={photo} priority />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
