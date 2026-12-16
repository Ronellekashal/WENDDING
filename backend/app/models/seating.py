import uuid
from datetime import datetime

from sqlalchemy import (
    CheckConstraint, ForeignKey, ForeignKeyConstraint, Integer, Numeric, String, UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.models._common import created_at, updated_at, uuid_pk


class SeatingTable(Base):
    """Table du plan de salle (propre à une cérémonie). Position stockée pour l'éditeur glisser-déposer."""

    __tablename__ = "tables"
    __table_args__ = (
        UniqueConstraint("event_id", "number"),
        UniqueConstraint("id", "event_id", name="uq_tables_id_event"),
        CheckConstraint("capacity BETWEEN 1 AND 50", name="capacity_range"),
        CheckConstraint("shape IN ('round', 'rectangle', 'square')", name="shape_values"),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    event_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("events.id", ondelete="CASCADE"), nullable=False)
    number: Mapped[int] = mapped_column(Integer, nullable=False)
    name: Mapped[str | None] = mapped_column(String(80))  # ex. « Table d'honneur », « Jasmin »
    capacity: Mapped[int] = mapped_column(Integer, nullable=False)
    shape: Mapped[str] = mapped_column(String(16), nullable=False, server_default="round")
    pos_x: Mapped[float] = mapped_column(Numeric(7, 2), nullable=False, server_default="0")
    pos_y: Mapped[float] = mapped_column(Numeric(7, 2), nullable=False, server_default="0")
    rotation: Mapped[float] = mapped_column(Numeric(5, 2), nullable=False, server_default="0")
    created_at: Mapped[datetime] = created_at()
    updated_at: Mapped[datetime] = updated_at()


class TableAssignment(Base):
    """Une place occupée = une personne (invité principal OU accompagnateur).
    Les clés étrangères composites garantissent que :
      - la table appartient bien à la cérémonie ;
      - l'invitation est autorisée pour cette cérémonie ;
      - l'invité / l'accompagnateur appartient bien à cette invitation.
    La capacité de la table est vérifiée par trigger (avec verrou de ligne)."""

    __tablename__ = "table_assignments"
    __table_args__ = (
        ForeignKeyConstraint(
            ["table_id", "event_id"], ["tables.id", "tables.event_id"],
            name="fk_table_assignments_table_event", ondelete="CASCADE",
        ),
        ForeignKeyConstraint(
            ["invitation_id", "event_id"], ["invitation_events.invitation_id", "invitation_events.event_id"],
            name="fk_table_assignments_invitation_event", ondelete="CASCADE",
        ),
        ForeignKeyConstraint(
            ["invitation_id", "guest_id"], ["invitations.id", "invitations.guest_id"],
            name="fk_table_assignments_invitation_guest", ondelete="CASCADE",
        ),
        ForeignKeyConstraint(
            ["companion_id", "invitation_id"], ["companions.id", "companions.invitation_id"],
            name="fk_table_assignments_companion_invitation", ondelete="CASCADE",
        ),
        CheckConstraint("num_nonnulls(guest_id, companion_id) = 1", name="exactly_one_person"),
        # Une personne n'a qu'une place par cérémonie
        UniqueConstraint("event_id", "guest_id"),
        UniqueConstraint("event_id", "companion_id"),
        UniqueConstraint("table_id", "seat_number"),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    table_id: Mapped[uuid.UUID] = mapped_column(nullable=False, index=True)
    event_id: Mapped[uuid.UUID] = mapped_column(nullable=False)
    invitation_id: Mapped[uuid.UUID] = mapped_column(nullable=False, index=True)
    guest_id: Mapped[uuid.UUID | None] = mapped_column()
    companion_id: Mapped[uuid.UUID | None] = mapped_column()
    seat_number: Mapped[int | None] = mapped_column(Integer)
    created_at: Mapped[datetime] = created_at()
