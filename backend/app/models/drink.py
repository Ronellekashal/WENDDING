import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean, CheckConstraint, ForeignKey, ForeignKeyConstraint, Integer, String, UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.models._common import created_at, updated_at, uuid_pk


class Drink(Base):
    """Boisson proposée (gérée par l'administration)."""

    __tablename__ = "drinks"
    __table_args__ = (
        CheckConstraint("servings_per_unit >= 1", name="servings_positive"),
        CheckConstraint("units_per_case >= 1", name="units_per_case_positive"),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    name: Mapped[str] = mapped_column(String(80), unique=True, nullable=False)
    category: Mapped[str] = mapped_column(String(30), nullable=False, server_default="soft")
    unit_label: Mapped[str] = mapped_column(String(30), nullable=False, server_default="bouteille")
    # Verres servis par unité (bouteille/canette) et unités par casier : servent au calcul des quantités
    servings_per_unit: Mapped[int] = mapped_column(Integer, nullable=False, server_default="1")
    units_per_case: Mapped[int] = mapped_column(Integer, nullable=False, server_default="24")
    is_alcoholic: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="false")
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="true")
    sort_order: Mapped[int] = mapped_column(Integer, nullable=False, server_default="0")
    created_at: Mapped[datetime] = created_at()
    updated_at: Mapped[datetime] = updated_at()


class DrinkSelection(Base):
    """Choix d'une invitation : `quantity` = nombre de personnes de l'invitation qui choisissent cette boisson.
    La somme des quantités est plafonnée au quota de places de l'invitation (trigger)."""

    __tablename__ = "drink_selections"
    __table_args__ = (
        ForeignKeyConstraint(
            ["invitation_id", "event_id"], ["invitation_events.invitation_id", "invitation_events.event_id"],
            name="fk_drink_selections_invitation_event", ondelete="CASCADE",
        ),
        UniqueConstraint("invitation_id", "event_id", "drink_id"),
        CheckConstraint("quantity >= 1", name="quantity_positive"),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    invitation_id: Mapped[uuid.UUID] = mapped_column(nullable=False, index=True)
    event_id: Mapped[uuid.UUID] = mapped_column(nullable=False)
    drink_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("drinks.id", ondelete="RESTRICT"), nullable=False)
    quantity: Mapped[int] = mapped_column(Integer, nullable=False, server_default="1")
    created_at: Mapped[datetime] = created_at()
    updated_at: Mapped[datetime] = updated_at()
