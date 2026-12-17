"""Création et accès aux invitations.

Chaque invitation a :
- un code lisible (HE2027-X8K29), imprimé sur le faire-part ;
- un jeton secret (192 bits) joint au lien : seul son hachage sert à la vérification,
  une copie chiffrée permet à l'équipe de retrouver le lien pour le renvoyer ;
- un QR code signé (HMAC), présenté à l'accueil. Régénérer le lien révoque l'ancien QR.
"""
import secrets
import uuid
from datetime import UTC, datetime

from sqlalchemy import select, update
from sqlalchemy.orm import Session, selectinload

from app.core.codes import (
    generate_access_token, generate_invitation_code, hash_token, sign_qr_payload, tokens_match,
)
from app.core.config import get_settings
from app.core.security import decrypt_secret, encrypt_secret
from app.models import AuditLog, Event, Guest, Invitation, InvitationEvent, QrCode
from app.models.enums import InvitationKind, InvitationStatus

MAX_CODE_ATTEMPTS = 20


class InvitationError(ValueError):
    """Erreur métier présentable à l'équipe."""


def _unique_code(db: Session) -> str:
    for _ in range(MAX_CODE_ATTEMPTS):
        code = generate_invitation_code()
        if db.scalar(select(Invitation.id).where(Invitation.code == code)) is None:
            return code
    raise InvitationError("Impossible de générer un code unique, réessayez.")


def _issue_access(db: Session, inv: Invitation) -> str:
    """Nouveau jeton + nouveau QR ; l'ancien lien et l'ancien QR cessent de fonctionner."""
    token = generate_access_token()
    inv.access_token_hash = hash_token(token)
    inv.access_token_encrypted = encrypt_secret(token)
    now = datetime.now(UTC)
    if inv.id is not None:
        db.execute(
            update(QrCode).where(QrCode.invitation_id == inv.id, QrCode.revoked_at.is_(None)).values(revoked_at=now)
        )
    db.flush()
    db.add(QrCode(invitation_id=inv.id, nonce=secrets.token_hex(8)))
    db.flush()
    return token


def default_kind(max_seats: int, has_partner: bool = False) -> InvitationKind:
    """1 place : individuelle · 2 places ou conjoint nommé : couple · au-delà : famille."""
    if max_seats > 2:
        return InvitationKind.FAMILY
    if max_seats == 2 or has_partner:
        return InvitationKind.COUPLE
    return InvitationKind.INDIVIDUAL


def create_invitation(
    db: Session, *, guest: Guest, max_seats: int, events: dict[str, int],
    kind: InvitationKind | None = None, personal_message: str | None = None,
    created_by_id: uuid.UUID | None = None,
) -> tuple[Invitation, str]:
    if not events:
        raise InvitationError("Choisissez au moins une cérémonie.")
    found = {e.slug: e for e in db.scalars(select(Event).where(Event.slug.in_(events)))}
    missing = sorted(set(events) - set(found))
    if missing:
        raise InvitationError(f"Cérémonie inconnue : {', '.join(missing)}.")
    for slug, seats in events.items():
        if not 1 <= seats <= max_seats:
            raise InvitationError(
                f"{found[slug].name} : le nombre de places doit être entre 1 et {max_seats}."
            )
    kind = kind or default_kind(max_seats, bool(guest.partner_first_name))
    if kind is InvitationKind.COUPLE and max_seats != 2:
        raise InvitationError("Une invitation couple vaut 2 places (choisissez « Famille » au-delà).")
    inv = Invitation(
        code=_unique_code(db), access_token_hash="pending-" + secrets.token_hex(16), guest=guest,
        max_seats=max_seats, personal_message=personal_message or None,
        kind=kind,
        status=InvitationStatus.GENERATED, created_by_id=created_by_id,
    )
    db.add(inv)
    db.flush()
    for slug, seats in events.items():
        db.add(InvitationEvent(invitation_id=inv.id, event_id=found[slug].id, seats_allowed=seats))
    token = _issue_access(db, inv)
    audit(db, "invitation.created", inv, user_id=created_by_id, details={"code": inv.code})
    return inv, token


def regenerate_access(db: Session, inv: Invitation, user_id: uuid.UUID | None = None) -> str:
    token = _issue_access(db, inv)
    audit(db, "invitation.link_regenerated", inv, user_id=user_id, details={"code": inv.code})
    return token


def invitation_link(inv: Invitation, token: str | None = None) -> str | None:
    token = token or (decrypt_secret(inv.access_token_encrypted) if inv.access_token_encrypted else None)
    if not token:
        return None
    return f"{get_settings().public_base_url.rstrip('/')}/invitation/{inv.code}?k={token}"


def active_qr(db: Session, inv: Invitation) -> QrCode | None:
    return db.scalar(
        select(QrCode).where(QrCode.invitation_id == inv.id, QrCode.revoked_at.is_(None))
        .order_by(QrCode.created_at.desc())
    )


def qr_payload(db: Session, inv: Invitation) -> str | None:
    qr = active_qr(db, inv)
    return sign_qr_payload(inv.code, qr.nonce, get_settings().secret_key) if qr else None


def load_options():
    return (
        selectinload(Invitation.guest),
        selectinload(Invitation.events).selectinload(InvitationEvent.event),
    )


def find_for_guest(db: Session, code: str, token: str | None) -> Invitation | None:
    """Invitation accessible par le lien personnel. Même réponse (None) quel que soit le motif du refus."""
    if not token or len(token) > 128:
        return None
    inv = db.scalar(select(Invitation).where(Invitation.code == code.upper()).options(*load_options()))
    if inv is None or inv.status == InvitationStatus.CANCELLED:
        return None
    return inv if tokens_match(token, inv.access_token_hash) else None


def record_open(db: Session, inv: Invitation) -> None:
    now = datetime.now(UTC)
    inv.open_count += 1
    inv.last_opened_at = now
    if inv.first_opened_at is None:
        inv.first_opened_at = now
    if inv.status in (InvitationStatus.GENERATED, InvitationStatus.SENT):
        inv.status = InvitationStatus.OPENED
    db.flush()


def mark_sent(db: Session, inv: Invitation, user_id: uuid.UUID | None = None) -> None:
    if inv.status == InvitationStatus.GENERATED:
        inv.status = InvitationStatus.SENT
    inv.sent_at = inv.sent_at or datetime.now(UTC)
    audit(db, "invitation.marked_sent", inv, user_id=user_id)
    db.flush()


def cancel(db: Session, inv: Invitation, user_id: uuid.UUID | None = None) -> None:
    inv.status = InvitationStatus.CANCELLED
    db.execute(
        update(QrCode).where(QrCode.invitation_id == inv.id, QrCode.revoked_at.is_(None))
        .values(revoked_at=datetime.now(UTC))
    )
    audit(db, "invitation.cancelled", inv, user_id=user_id, details={"code": inv.code})
    db.flush()


def audit(db: Session, action: str, inv: Invitation | None = None, *, user_id: uuid.UUID | None = None,
          details: dict | None = None, entity: str = "invitation", entity_id: str | None = None,
          ip: str | None = None) -> None:
    db.add(AuditLog(
        actor_user_id=user_id, action=action, entity=entity,
        entity_id=entity_id or (str(inv.id) if inv else None), details=details or {}, ip_address=ip,
    ))
