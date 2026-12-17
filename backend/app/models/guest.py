import uuid
from datetime import datetime

from sqlalchemy import CheckConstraint, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models._common import created_at, str_enum, updated_at, uuid_pk
from app.models.enums import GuestSide


class Guest(Base):
    """Invité principal (destinataire de l'invitation)."""

    __tablename__ = "guests"
    __table_args__ = (
        # Numéro WhatsApp au format international E.164 (ex. +243970000000)
        CheckConstraint(r"phone IS NULL OR phone ~ '^\+[1-9][0-9]{7,14}$'", name="phone_e164"),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    first_name: Mapped[str] = mapped_column(String(80), nullable=False)
    last_name: Mapped[str] = mapped_column(String(80), nullable=False)
    # Formule d'adresse sur le faire-part (ex. « Famille Kabeya », « M. et Mme Ilunga ») — prioritaire
    # Prénom du conjoint pour une invitation « couple » (ex. « Marie » → « Jean & Marie Ilunga »)
    partner_first_name: Mapped[str | None] = mapped_column(String(80))
    display_name: Mapped[str | None] = mapped_column(String(150))
    phone: Mapped[str | None] = mapped_column(String(20), index=True)
    email: Mapped[str | None] = mapped_column(String(255))
    side: Mapped[GuestSide] = mapped_column(
        str_enum(GuestSide, "guest_side"), nullable=False, server_default=GuestSide.BOTH.value
    )
    category: Mapped[str | None] = mapped_column(String(50))  # famille, amis, collègues, église…
    notes: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = created_at()
    updated_at: Mapped[datetime] = updated_at()

    invitation: Mapped["Invitation | None"] = relationship(back_populates="guest", uselist=False)  # noqa: F821
