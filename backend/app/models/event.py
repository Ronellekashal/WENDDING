import uuid
from datetime import datetime
from decimal import Decimal

from sqlalchemy import Boolean, CheckConstraint, DateTime, Integer, Numeric, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.models._common import created_at, str_enum, updated_at, uuid_pk
from app.models.enums import EventKind


class Event(Base):
    """Les trois cérémonies, indépendantes les unes des autres."""

    __tablename__ = "events"
    __table_args__ = (
        CheckConstraint("ends_at IS NULL OR ends_at > starts_at", name="ends_after_starts"),
        CheckConstraint("latitude IS NULL OR latitude BETWEEN -90 AND 90", name="latitude_range"),
        CheckConstraint("longitude IS NULL OR longitude BETWEEN -180 AND 180", name="longitude_range"),
        CheckConstraint(
            "(latitude IS NULL) = (longitude IS NULL)", name="lat_lng_together"
        ),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    slug: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    kind: Mapped[EventKind] = mapped_column(str_enum(EventKind, "event_kind"), nullable=False)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    starts_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    # NULL = « à partir de » (pas d'heure de fin annoncée)
    ends_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    venue_name: Mapped[str] = mapped_column(String(150), nullable=False)
    address: Mapped[str | None] = mapped_column(String(255))
    # Coordonnées GPS saisies par l'administration APRÈS vérification sur place.
    latitude: Mapped[Decimal | None] = mapped_column(Numeric(9, 6))
    longitude: Mapped[Decimal | None] = mapped_column(Numeric(9, 6))
    maps_url: Mapped[str | None] = mapped_column(String(500))
    location_verified: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="false")
    dress_code: Mapped[str | None] = mapped_column(String(255))
    # Palette de l'identité visuelle de la cérémonie, ex. {"primary": "#6D1A36", ...}
    theme: Mapped[dict] = mapped_column(JSONB, nullable=False, server_default="{}")
    has_seating: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="false")
    has_drinks: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="false")
    sort_order: Mapped[int] = mapped_column(Integer, nullable=False, server_default="0")
    created_at: Mapped[datetime] = created_at()
    updated_at: Mapped[datetime] = updated_at()
