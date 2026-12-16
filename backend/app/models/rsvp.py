import uuid
from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models._common import created_at, str_enum, updated_at, uuid_pk
from app.models.enums import RsvpStatus


class Rsvp(Base):
    """Réponse PAR cérémonie : un invité peut venir au civil et décliner la soirée."""

    __tablename__ = "rsvp"
    __table_args__ = (
        CheckConstraint("attendees_count >= 0", name="attendees_non_negative"),
        CheckConstraint(
            "(status = 'attending' AND attendees_count >= 1) OR (status <> 'attending' AND attendees_count = 0)",
            name="attendees_match_status",
        ),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    invitation_event_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("invitation_events.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    status: Mapped[RsvpStatus] = mapped_column(
        str_enum(RsvpStatus, "rsvp_status"), nullable=False, server_default=RsvpStatus.PENDING.value
    )
    # ≤ invitation_events.seats_allowed (vérifié par trigger)
    attendees_count: Mapped[int] = mapped_column(Integer, nullable=False, server_default="0")
    note: Mapped[str | None] = mapped_column(Text)  # allergies, besoins particuliers…
    responded_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = created_at()
    updated_at: Mapped[datetime] = updated_at()

    invitation_event: Mapped["InvitationEvent"] = relationship(back_populates="rsvp")  # noqa: F821
