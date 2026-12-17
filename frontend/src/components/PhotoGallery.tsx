"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import type { GalleryPhoto } from "@/lib/content";

/** Grille de photos en colonnes + visionneuse plein écran (clavier, glisser, téléchargement). */
export function PhotoGallery({ photos, title }: { photos: GalleryPhoto[]; title: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  const close = useCallback(() => {
    setIndex(null);
    opener.current?.focus();
  }, []);

  return (
    <>
      <ul className="columns-2 gap-3 sm:gap-4 lg:columns-3 [&>li]:mb-3 sm:[&>li]:mb-4">
        {photos.map((p, i) => (
          <li key={p.src} className="break-inside-avoid">
            <button
              type="button"
              onClick={(e) => { opener.current = e.currentTarget; setIndex(i); }}
              className="group block w-full overflow-hidden rounded-2xl bg-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
              aria-label={`Agrandir : ${p.alt}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.thumb}
                alt={p.alt}
                width={p.width}
                height={p.height}
                loading="lazy"
                decoding="async"
                className="h-auto w-full transition duration-700 ease-out group-hover:scale-[1.03]"
              />
            </button>
          </li>
        ))}
      </ul>
      <AnimatePresence>
        {index !== null && (
          <Lightbox photos={photos} index={index} title={title} onIndex={setIndex} onClose={close} />
        )}
      </AnimatePresence>
    </>
  );
}

function Lightbox({ photos, index, title, onIndex, onClose }: {
  photos: GalleryPhoto[]; index: number; title: string;
  onIndex: (i: number) => void; onClose: () => void;
}) {
  const photo = photos[index];
  const count = photos.length;
  const closeBtn = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);
  const prev = useCallback(() => onIndex((index - 1 + count) % count), [index, count, onIndex]);
  const next = useCallback(() => onIndex((index + 1) % count), [index, count, onIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, prev, next]);

  useEffect(() => {
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    return () => { document.body.style.overflow = overflow; };
  }, []);

  // Précharge les voisines pour une navigation fluide.
  useEffect(() => {
    for (const j of [index - 1, index + 1]) {
      const p = photos[(j + count) % count];
      const img = new Image();
      img.src = p.src;
    }
  }, [index, count, photos]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} — photo ${index + 1} sur ${count}`}
      className="fixed inset-0 z-[60] flex flex-col bg-night/95 text-cream backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) (dx > 0 ? prev : next)();
      }}
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <p className="text-sm tracking-wide text-cream/70" aria-live="polite">
          {title} · {index + 1} / {count}
        </p>
        <div className="flex items-center gap-1">
          <a
            href={photo.src}
            download={`herve-esther-${photo.src.split("/").pop()}`}
            className="rounded-full px-4 py-2 text-sm text-cream/85 hover:bg-cream/10 hover:text-cream"
          >
            Télécharger
          </a>
          <button
            ref={closeBtn}
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-cream/10"
            aria-label="Fermer"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-6 sm:px-20">
        <AnimatePresence mode="wait" initial={false}>
          <motion.img
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            className="max-h-full max-w-full rounded-lg object-contain shadow-2xl select-none"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            draggable={false}
          />
        </AnimatePresence>
        <NavButton side="left" onClick={prev} label="Photo précédente" />
        <NavButton side="right" onClick={next} label="Photo suivante" />
      </div>
    </motion.div>
  );
}

function NavButton({ side, onClick, label }: { side: "left" | "right"; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`absolute top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-cream/25 bg-night/40 hover:bg-cream/10 sm:flex ${side === "left" ? "left-4" : "right-4"}`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <path d={side === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
      </svg>
    </button>
  );
}
