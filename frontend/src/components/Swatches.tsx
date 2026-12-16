import { DRESS_PALETTES } from "@/lib/content";
import type { EventKind } from "@/lib/types";

export function Swatches({ kind, ring = "rgba(0,0,0,0.12)" }: { kind: EventKind; ring?: string }) {
  const colors = DRESS_PALETTES[kind] ?? [];
  if (!colors.length) return null;
  return (
    <ul className="flex flex-wrap gap-5">
      {colors.map((c) => (
        <li key={c.hex} className="flex items-center gap-3">
          <span className="h-11 w-11 rounded-full" style={{ background: c.hex, boxShadow: `0 0 0 1px ${ring}, 0 0 0 5px transparent` }} aria-hidden />
          <span className="text-sm">{c.name}</span>
        </li>
      ))}
    </ul>
  );
}
