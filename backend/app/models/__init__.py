"""Importer ce paquet enregistre tous les modèles dans Base.metadata (utilisé par Alembic)."""
from app.models.audit import AuditLog
from app.models.checkin import CheckIn, QrCode
from app.models.drink import Drink, DrinkSelection
from app.models.event import Event
from app.models.gift import Gift
from app.models.guest import Guest
from app.models.guestbook import GuestbookEntry
from app.models.invitation import Companion, Invitation, InvitationEvent
from app.models.media import Album, Photo
from app.models.notification import Notification
from app.models.rsvp import Rsvp
from app.models.seating import SeatingTable, TableAssignment
from app.models.setting import Setting
from app.models.user import User

__all__ = [
    "AuditLog", "CheckIn", "QrCode", "Drink", "DrinkSelection", "Event", "Gift", "Guest",
    "GuestbookEntry", "Companion", "Invitation", "InvitationEvent", "Album", "Photo",
    "Notification", "Rsvp", "SeatingTable", "TableAssignment", "Setting", "User",
]
