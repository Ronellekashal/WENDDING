import uuid
from datetime import datetime
from decimal import Decimal

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.models._common import created_at, str_enum, updated_at, uuid_pk
from app.models.enums import GiftMethod, GiftStatus


class Gift(Base):
    """Déclaration facultative d'un cadeau. Données STRICTEMENT privées (administration uniquement)."""

    __tablename__ = "gifts"
    __table_args__ = (
        CheckConstraint("amount IS NULL OR amount > 0", name="amount_positive"),
        CheckConstraint("currency IN ('USD', 'CDF', 'EUR', 'ZAR')", name="currency_values"),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    invitation_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("invitations.id", ondelete="SET NULL"))
    donor_name: Mapped[str] = mapped_column(String(150), nullable=False)
    amount: Mapped[Decimal | None] = mapped_column(Numeric(12, 2))  # montant facultatif
    currency: Mapped[str] = mapped_column(String(3), nullable=False, server_default="USD")
    method: Mapped[GiftMethod] = mapped_column(str_enum(GiftMethod, "gift_method"), nullable=False)
    reference: Mapped[str | None] = mapped_column(String(120))  # n° de transaction déclaré
    message: Mapped[str | None] = mapped_column(Text)
    status: Mapped[GiftStatus] = mapped_column(
        str_enum(GiftStatus, "gift_status"), nullable=False, server_default=GiftStatus.DECLARED.value
    )
    confirmed_by_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))
    confirmed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = created_at()
    updated_at: Mapped[datetime] = updated_at()
