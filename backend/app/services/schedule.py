"""Analyse du programme : détecte les cérémonies qui se chevauchent (alerte logistique pour l'administration)."""
from dataclasses import dataclass
from datetime import datetime

from app.core.config import get_settings
from app.models import Event


@dataclass(frozen=True)
class Overlap:
    first: str
    second: str
    starts_at: datetime
    ends_at: datetime | None  # None = chevauchement ouvert (événement sans heure de fin)
    same_venue: bool

    @property
    def minutes(self) -> int | None:
        return None if self.ends_at is None else int((self.ends_at - self.starts_at).total_seconds() // 60)

    def message(self) -> str:
        tz = get_settings().tz
        start = self.starts_at.astimezone(tz).strftime("%H:%M")
        end = self.ends_at.astimezone(tz).strftime("%H:%M") if self.ends_at else "…"
        span = f"de {start} à {end}" + (f", {self.minutes} min" if self.minutes is not None else "")
        where = "même lieu" if self.same_venue else "LIEUX DIFFÉRENTS : prévoir le déplacement des invités"
        return f"« {self.first} » et « {self.second} » se chevauchent ({span}) — {where}."


def find_overlaps(events: list[Event]) -> list[Overlap]:
    ordered = sorted(events, key=lambda e: e.starts_at)
    result: list[Overlap] = []
    for i, a in enumerate(ordered):
        for b in ordered[i + 1:]:
            a_end, b_end = a.ends_at, b.ends_at
            if a_end is not None and b.starts_at >= a_end:
                continue  # b commence après la fin de a
            start = max(a.starts_at, b.starts_at)
            ends = [t for t in (a_end, b_end) if t is not None]
            end = min(ends) if len(ends) == 2 else (ends[0] if ends else None)
            if end is not None and end <= start:
                continue
            result.append(Overlap(a.name, b.name, start, end, a.venue_name == b.venue_name))
    return result
