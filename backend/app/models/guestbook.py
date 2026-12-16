import uuid
from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.models._common import created_at, str_enum, uuid_pk
from app.models.enums import GuestbookKind, ModerationStatus


class GuestbookEntry(Base):
    """Message du livre d'or : publié seulement après validation."""

    __tablename__ = "guestbook"
    __table_args__ = (
        CheckConstraint("char_length(message) BETWEEN 2 AND 2000", name="message_length"),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    invitation_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("invitations.id", ondelete="SET NULL"))
    author_name: Mapped[str] = mapped_column(String(150), nullable=False)
    kind: Mapped[GuestbookKind] = mapped_column(
        str_enum(GuestbookKind, "guestbook_kind"), nullable=False,
        server_default=GuestbookKind.CONGRATULATIONS.value,
    )
    message: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[ModerationStatus] = mapped_column(
        str_enum(ModerationStatus, "moderation_status"), nullable=False,
        server_default=ModerationStatus.PENDING.value, index=True,
    )
    moderated_by_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))
    moderated_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = created_at()
