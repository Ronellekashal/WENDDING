"use client";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

/** Apparition douce au défilement (désactivée si l'utilisateur préfère moins d'animations). */
export function Reveal({ children, delay = 0, className = "", y = 28, as = "div" }: {
  children: ReactNode; delay?: number; className?: string; y?: number; as?: "div" | "li";
}) {
  const Tag = as === "li" ? motion.li : motion.div;
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Tag>
  );
}
