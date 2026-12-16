from datetime import datetime
from decimal import Decimal
from urllib.parse import quote_plus

from pydantic import BaseModel, ConfigDict, computed_field, field_serializer

from app.core.config import get_settings

from app.models.enums import EventKind


class EventPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    slug: str
    kind: EventKind
    name: str
    description: str | None
    starts_at: datetime
    ends_at: datetime | None
    venue_name: str
    address: str | None
    dress_code: str | None
    theme: dict
    location_verified: bool
    latitude: Decimal | None
    longitude: Decimal | None
    maps_url: str | None

    @field_serializer("starts_at", "ends_at")
    def _local_time(self, value: datetime | None) -> str | None:
        """Heures renvoyées en heure de Lubumbashi (ex. 2027-02-19T20:00:00+02:00)."""
        return value.astimezone(get_settings().tz).isoformat() if value else None

    @computed_field
    @property
    def directions_url(self) -> str | None:
        """Lien « Obtenir l'itinéraire » — uniquement quand le lieu a été vérifié."""
        if not self.location_verified:
            return None
        if self.latitude is not None and self.longitude is not None:
            return f"https://www.google.com/maps/dir/?api=1&destination={self.latitude:.6f},{self.longitude:.6f}"
        query = quote_plus(f"{self.venue_name}, {self.address or ''}")
        return f"https://www.google.com/maps/dir/?api=1&destination={query}"


class SettingPublic(BaseModel):
    key: str
    value: object
