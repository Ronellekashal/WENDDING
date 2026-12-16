import uuid
from datetime import datetime

from sqlalchemy import (
    CheckConstraint, DateTime, ForeignKey, ForeignKeyConstraint, Integer, String, UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.models._common import created_at, uuid_pk


class QrCode(Base):
    """QR code personnel. Le contenu est signé (HMAC) ; on garde le nonce pour pouvoir le révoquer/régénérer."""

    __tablename__ = "qr_codes"

    id: Mapped[uuid.UUID] = uuid_pk()
    invitation_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("invitations.id", ondelete="CASCADE"), nullable=False, index=True
    )
    nonce: Mapped[str] = mapped_column(String(32), unique=True, nullable=False)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = created_at()


class CheckIn(Base):
    """Arrivée enregistrée à l'accueil. Contrôle indépendant par cérémonie,
    double enregistrement impossible (contrainte d'unicité invitation × cérémonie)."""

    __tablename__ = "check_ins"
    __table_args__ = (
        ForeignKeyConstraint(
            ["invitation_id", "event_id"], ["invitation_events.invitation_id", "invitation_events.event_id"],
            name="fk_check_ins_invitation_event", ondelete="CASCADE",
        ),
        UniqueConstraint("invitation_id", "event_id"),
        CheckConstraint("persons_count >= 1", name="persons_positive"),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    invitation_id: Mapped[uuid.UUID] = mapped_column(nullable=False)
    event_id: Mapped[uuid.UUID] = mapped_column(nullable=False, index=True)
    qr_code_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("qr_codes.id", ondelete="SET NULL"))
    # ≤ invitation_events.seats_allowed (trigger)
    persons_count: Mapped[int] = mapped_column(Integer, nullable=False)
    checked_in_by_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))
    device_label: Mapped[str | None] = mapped_column(String(80))
    checked_in_at: Mapped[datetime] = created_at()
