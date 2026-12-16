import uuid
from datetime import datetime

from sqlalchemy import Boolean, CheckConstraint, ForeignKey, String
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.models._common import updated_at


class Setting(Base):
    """Réglages administrables (clé → valeur JSON).
    `scope` contrôle la visibilité : public (tout le monde), guests (invitation valide), private (équipe)."""

    __tablename__ = "settings"
    __table_args__ = (
        CheckConstraint("scope IN ('public', 'guests', 'private')", name="scope_values"),
    )

    key: Mapped[str] = mapped_column(String(80), primary_key=True)
    value: Mapped[dict | list | str | int | float | bool | None] = mapped_column(JSONB)
    scope: Mapped[str] = mapped_column(String(10), nullable=False, server_default="private")
    description: Mapped[str | None] = mapped_column(String(255))
    updated_by_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))
    updated_at: Mapped[datetime] = updated_at()
