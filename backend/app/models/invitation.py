import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean, CheckConstraint, DateTime, ForeignKey, Integer, String, Text, UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models._common import created_at, str_enum, updated_at, uuid_pk
from app.models.enums import InvitationKind, InvitationStatus


class Invitation(Base):
    """Le faire-part personnel. `max_seats` = nombre TOTAL de places (invité principal inclus).
    C'est ce plafond, garanti par la base, qui empêche un lien partagé d'ajouter des places."""

    __tablename__ = "invitations"
    __table_args__ = (
        CheckConstraint(r"code ~ '^HE2027-[2-9A-HJKMNP-TV-Z]{5}$'", name="code_format"),
        CheckConstraint("max_seats BETWEEN 1 AND 20", name="max_seats_range"),
        # Clé candidate utilisée par des clés étrangères composites (table_assignments)
        UniqueConstraint("id", "guest_id", name="uq_invitations_id_guest"),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    code: Mapped[str] = mapped_column(String(12), unique=True, nullable=False)
    access_token_hash: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    # Le même jeton, chiffré (Fernet, clé dérivée de SECRET_KEY) : permet à l'équipe de
    # retrouver le lien pour le renvoyer, sans jamais le stocker en clair.
    access_token_encrypted: Mapped[str | None] = mapped_column(Text)
    guest_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("guests.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    kind: Mapped[InvitationKind] = mapped_column(
        str_enum(InvitationKind, "invitation_kind"), nullable=False,
        server_default=InvitationKind.INDIVIDUAL.value,
    )
    status: Mapped[InvitationStatus] = mapped_column(
        str_enum(InvitationStatus, "invitation_status"), nullable=False,
        server_default=InvitationStatus.DRAFT.value,
    )
    max_seats: Mapped[int] = mapped_column(Integer, nullable=False, server_default="1")
    personal_message: Mapped[str | None] = mapped_column(Text)
    language: Mapped[str] = mapped_column(String(5), nullable=False, server_default="fr")
    # Date limite de modification propre à cette invitation (sinon : réglage global)
    rsvp_deadline: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    rsvp_locked: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="false")
    sent_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    first_opened_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    last_opened_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    open_count: Mapped[int] = mapped_column(Integer, nullable=False, server_default="0")
    created_by_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))
    created_at: Mapped[datetime] = created_at()
    updated_at: Mapped[datetime] = updated_at()

    guest: Mapped["Guest"] = relationship(back_populates="invitation")  # noqa: F821
    events: Mapped[list["InvitationEvent"]] = relationship(
        back_populates="invitation", cascade="all, delete-orphan"
    )
    companions: Mapped[list["Companion"]] = relationship(
        back_populates="invitation", cascade="all, delete-orphan"
    )


class InvitationEvent(Base):
    """Autorisation d'une invitation pour UNE cérémonie, avec son propre quota de places."""

    __tablename__ = "invitation_events"
    __table_args__ = (
        UniqueConstraint("invitation_id", "event_id"),
        CheckConstraint("seats_allowed >= 1", name="seats_allowed_positive"),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    invitation_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("invitations.id", ondelete="CASCADE"), nullable=False
    )
    event_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("events.id", ondelete="RESTRICT"), nullable=False)
    # ≤ invitations.max_seats (vérifié par trigger)
    seats_allowed: Mapped[int] = mapped_column(Integer, nullable=False)
    created_at: Mapped[datetime] = created_at()

    invitation: Mapped[Invitation] = relationship(back_populates="events")
    event: Mapped["Event"] = relationship()  # noqa: F821
    rsvp: Mapped["Rsvp | None"] = relationship(back_populates="invitation_event", uselist=False)  # noqa: F821


class Companion(Base):
    """Accompagnateur nommé (pré-rempli par l'administration ou ajouté par l'invité)."""

    __tablename__ = "companions"
    __table_args__ = (
        UniqueConstraint("id", "invitation_id", name="uq_companions_id_invitation"),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    invitation_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("invitations.id", ondelete="CASCADE"), nullable=False, index=True
    )
    full_name: Mapped[str] = mapped_column(String(150), nullable=False)
    is_child: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="false")
    added_by_guest: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="false")
    created_at: Mapped[datetime] = created_at()

    invitation: Mapped[Invitation] = relationship(back_populates="companions")
