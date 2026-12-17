from enum import StrEnum


class UserRole(StrEnum):
    ADMIN = "admin"                # Administrateur principal : tout
    COORDINATOR = "coordinator"    # Invitations, RSVP, tables
    RECEPTION = "reception"        # Scan des QR codes
    PHOTOGRAPHER = "photographer"  # Photos et vidéos


class GuestSide(StrEnum):
    GROOM = "groom"
    BRIDE = "bride"
    BOTH = "both"


class InvitationKind(StrEnum):
    INDIVIDUAL = "individual"
    COUPLE = "couple"
    FAMILY = "family"


class InvitationStatus(StrEnum):
    DRAFT = "draft"
    GENERATED = "generated"
    SENT = "sent"
    OPENED = "opened"
    RESPONDED = "responded"
    CANCELLED = "cancelled"


class EventKind(StrEnum):
    CIVIL = "civil"
    RELIGIOUS = "religious"
    PARTY = "party"


class RsvpStatus(StrEnum):
    PENDING = "pending"
    ATTENDING = "attending"
    DECLINED = "declined"


class AlbumCategory(StrEnum):
    COUPLE = "couple"
    PREPARATIONS = "preparations"
    CIVIL = "civil"
    RELIGIOUS = "religious"
    PARTY = "party"
    VIDEOS = "videos"
    OTHER = "other"


class Visibility(StrEnum):
    PUBLIC = "public"    # Tout visiteur
    GUESTS = "guests"    # Invités avec invitation valide
    PRIVATE = "private"  # Équipe uniquement


class MediaType(StrEnum):
    PHOTO = "photo"
    VIDEO = "video"


class GuestbookKind(StrEnum):
    CONGRATULATIONS = "congratulations"
    BLESSING = "blessing"
    ADVICE = "advice"
    PERSONAL = "personal"


class ModerationStatus(StrEnum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"


class GiftMethod(StrEnum):
    CASH_ON_SITE = "cash_on_site"
    MOBILE_MONEY = "mobile_money"
    BANK_TRANSFER = "bank_transfer"
    OTHER = "other"


class GiftStatus(StrEnum):
    DECLARED = "declared"
    RECEIVED = "received"
    THANKED = "thanked"


class NotificationChannel(StrEnum):
    WHATSAPP = "whatsapp"
    SMS = "sms"
    EMAIL = "email"
    MANUAL = "manual"  # Partage manuel (lien copié / bouton wa.me)


class NotificationStatus(StrEnum):
    QUEUED = "queued"
    SENT = "sent"
    DELIVERED = "delivered"
    READ = "read"
    FAILED = "failed"
