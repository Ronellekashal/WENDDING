from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.codes import generate_access_token, generate_invitation_code, hash_token
from app.models import Companion, Event, Guest, Invitation, InvitationEvent, SeatingTable
from app.models.enums import InvitationKind


def event(db: Session, slug: str = "soiree-dansante") -> Event:
    return db.scalars(select(Event).where(Event.slug == slug)).one()


def invitation(db: Session, max_seats: int = 2, events: dict[str, int] | None = None,
               companions: int = 0) -> Invitation:
    guest = Guest(first_name="Jean", last_name="Kasongo", phone="+243970000001")
    inv = Invitation(
        code=generate_invitation_code(), access_token_hash=hash_token(generate_access_token()),
        guest=guest, max_seats=max_seats,
        kind=InvitationKind.FAMILY if max_seats > 2 else InvitationKind.INDIVIDUAL,
    )
    db.add(inv)
    db.flush()
    for slug, seats in (events or {"soiree-dansante": max_seats}).items():
        db.add(InvitationEvent(invitation_id=inv.id, event_id=event(db, slug).id, seats_allowed=seats))
    for i in range(companions):
        db.add(Companion(invitation_id=inv.id, full_name=f"Accompagnateur {i + 1}"))
    db.flush()
    return inv


def table(db: Session, capacity: int = 2, number: int = 1, slug: str = "soiree-dansante") -> SeatingTable:
    t = SeatingTable(event_id=event(db, slug).id, number=number, capacity=capacity)
    db.add(t)
    db.flush()
    return t
