import re
import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_serializer, field_validator, model_validator

from app.core.config import get_settings
from app.models.enums import GuestSide, InvitationKind, InvitationStatus, UserRole
from app.schemas.event import EventPublic

E164 = re.compile(r"^\+[1-9][0-9]{7,14}$")


def _local(value: datetime | None) -> str | None:
    return value.astimezone(get_settings().tz).isoformat() if value else None


# --- Équipe ---------------------------------------------------------------

class LoginIn(BaseModel):
    email: str = Field(max_length=255)
    password: str = Field(max_length=200)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    email: str
    full_name: str
    role: UserRole


class SessionOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_at: datetime
    user: UserOut


# --- Création d'invitation ------------------------------------------------

class GuestIn(BaseModel):
    first_name: str = Field(min_length=1, max_length=80)
    last_name: str = Field(min_length=1, max_length=80)
    partner_first_name: str | None = Field(default=None, max_length=80)
    display_name: str | None = Field(default=None, max_length=150)
    phone: str | None = None
    email: EmailStr | None = None
    side: GuestSide = GuestSide.BOTH
    category: str | None = Field(default=None, max_length=50)
    notes: str | None = Field(default=None, max_length=2000)

    @field_validator("first_name", "last_name", "partner_first_name", "display_name", "category", mode="before")
    @classmethod
    def _strip(cls, v):
        return v.strip() or None if isinstance(v, str) else v

    @field_validator("phone", mode="before")
    @classmethod
    def _phone(cls, v):
        """Accepte « +243 97 000 0000 », « 00243… » ; enregistre le format international +243970000000."""
        if v is None or (isinstance(v, str) and not v.strip()):
            return None
        digits = re.sub(r"[\s.\-()]", "", str(v))
        if digits.startswith("00"):
            digits = "+" + digits[2:]
        if not E164.match(digits):
            raise ValueError("Numéro au format international attendu, ex. +243 970 000 000")
        return digits


class EventSeatsIn(BaseModel):
    slug: str
    seats: int = Field(ge=1, le=20)


class InvitationCreate(BaseModel):
    guest: GuestIn
    max_seats: int = Field(ge=1, le=20)
    kind: InvitationKind | None = None
    personal_message: str | None = Field(default=None, max_length=500)
    events: list[EventSeatsIn] = Field(min_length=1)

    @model_validator(mode="after")
    def _check(self) -> "InvitationCreate":
        slugs = [e.slug for e in self.events]
        if len(set(slugs)) != len(slugs):
            raise ValueError("Une cérémonie est sélectionnée deux fois.")
        for e in self.events:
            if e.seats > self.max_seats:
                raise ValueError("Une cérémonie ne peut pas avoir plus de places que l'invitation.")
        if self.kind is InvitationKind.COUPLE and self.max_seats != 2:
            raise ValueError("Une invitation couple vaut 2 places (choisissez « Famille » au-delà).")
        if self.kind is InvitationKind.INDIVIDUAL and self.max_seats != 1:
            raise ValueError("Une invitation individuelle vaut 1 place.")
        if self.guest.partner_first_name and self.kind not in (None, InvitationKind.COUPLE):
            raise ValueError("Le prénom du conjoint ne s'utilise que pour une invitation couple.")
        return self


# --- Vues -------------------------------------------------------------------

class GuestOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    first_name: str
    last_name: str
    partner_first_name: str | None
    display_name: str | None
    phone: str | None
    email: str | None
    side: GuestSide
    category: str | None


class InvitationEventOut(BaseModel):
    slug: str
    name: str
    seats_allowed: int


class InvitationAdminOut(BaseModel):
    id: uuid.UUID
    code: str
    status: InvitationStatus
    kind: InvitationKind
    max_seats: int
    personal_message: str | None
    guest: GuestOut
    events: list[InvitationEventOut]
    link: str | None
    open_count: int
    sent_at: datetime | None
    first_opened_at: datetime | None
    last_opened_at: datetime | None
    created_at: datetime

    @field_serializer("sent_at", "first_opened_at", "last_opened_at", "created_at")
    def _ser(self, v: datetime | None) -> str | None:
        return _local(v)


class GuestEventOut(EventPublic):
    seats_allowed: int


class InvitationGuestOut(BaseModel):
    """Ce que voit l'invité : jamais son téléphone, son e-mail ni les notes de l'équipe."""
    code: str
    display_name: str
    first_name: str
    greeting: str
    kind: InvitationKind
    max_seats: int
    personal_message: str | None
    events: list[GuestEventOut]
