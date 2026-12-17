/** Portrait des mariés dans une arche. Sans photo fournie, une illustration élégante la remplace. */
export function Portrait({ src, alt = "Hervé & Esther", className = "", position = "50% 22%", priority = false }: {
  src: string | null; alt?: string; className?: string; position?: string; priority?: boolean;
}) {
  return (
    <div className={`relative ${className}`}>
      <div className="absolute -inset-3 rounded-t-full border border-gold-soft/70" aria-hidden />
      <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-paper shadow-[0_40px_80px_-40px_rgba(60,40,20,0.45)]">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt}
            className="h-full w-full object-cover"
            style={{ objectPosition: position }}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding="async"
          />
        ) : (
          <PortraitPlaceholder />
        )}
      </div>
    </div>
  );
}

function PortraitPlaceholder() {
  return (
    <svg viewBox="0 0 400 500" className="h-full w-full" role="img" aria-label="Emplacement de la photo des mariés">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6e9dc" />
          <stop offset="0.55" stopColor="#ecd3c6" />
          <stop offset="1" stopColor="#c99a8c" />
        </linearGradient>
        <radialGradient id="sun" cx="0.5" cy="0.42" r="0.45">
          <stop offset="0" stopColor="#fff8ee" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff8ee" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="500" fill="url(#sky)" />
      <rect width="400" height="500" fill="url(#sun)" />
      {/* Collines */}
      <path d="M0 360 C80 330 140 345 200 335 C270 322 330 340 400 325 V500 H0Z" fill="#9a6b62" opacity="0.35" />
      <path d="M0 400 C90 380 170 395 230 385 C300 372 350 390 400 380 V500 H0Z" fill="#6d1a36" opacity="0.28" />
      {/* Branches d'olivier */}
      <g fill="none" stroke="#6b7445" strokeWidth="1.4" opacity="0.75">
        <path d="M30 470 C90 420 120 380 135 320" />
        <path d="M370 470 C310 420 280 380 265 320" />
      </g>
      <g fill="#6b7445" opacity="0.55">
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <ellipse cx={58 + i * 17} cy={448 - i * 30} rx="12" ry="4.5" transform={`rotate(${-50 + i * 6} ${58 + i * 17} ${448 - i * 30})`} />
            <ellipse cx={342 - i * 17} cy={448 - i * 30} rx="12" ry="4.5" transform={`rotate(${50 - i * 6} ${342 - i * 17} ${448 - i * 30})`} />
          </g>
        ))}
      </g>
      {/* Monogramme */}
      <g textAnchor="middle" fill="#3b2a24">
        <text x="200" y="232" fontFamily="var(--font-cormorant), Georgia, serif" fontSize="92" fontWeight="300">H</text>
        <text x="200" y="282" fontFamily="var(--font-cormorant), Georgia, serif" fontSize="40" fontStyle="italic" fill="#a8834a">&amp;</text>
        <text x="200" y="352" fontFamily="var(--font-cormorant), Georgia, serif" fontSize="92" fontWeight="300">E</text>
      </g>
      <text x="200" y="430" textAnchor="middle" fontFamily="var(--font-jost), sans-serif" fontSize="13" letterSpacing="2" fill="#3b2a24" opacity="0.7">
        Votre photo ici
      </text>
    </svg>
  );
}
