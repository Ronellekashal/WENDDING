"""Accès de l'invité à SON faire-part, par le lien personnel (code + jeton secret).
Toute erreur renvoie la même réponse 404 : impossible de deviner si un code existe."""
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import Invitation
from app.schemas.event import EventPublic
from app.schemas.invitation import GuestEventOut, InvitationGuestOut
from app.services import invitations as svc
from app.services.documents import guest_display_name, guest_greeting, invitation_pdf, qr_svg

router = APIRouter(prefix="/invitations", tags=["invité"])
PRIVATE = {"Cache-Control": "no-store, private", "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer"}
NOT_FOUND = "Invitation introuvable. Vérifiez le lien reçu."


def _find(db: Session, code: str, k: str | None) -> Invitation:
    inv = svc.find_for_guest(db, code, k)
    if inv is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NOT_FOUND)
    return inv


@router.get("/{code}", response_model=InvitationGuestOut)
def view(code: str, response: Response, k: str | None = Query(default=None, max_length=128),
         track: bool = True, db: Session = Depends(get_db)) -> InvitationGuestOut:
    inv = _find(db, code, k)
    if track:
        svc.record_open(db, inv)
        db.commit()
    response.headers.update(PRIVATE)
    events = sorted(inv.events, key=lambda ie: (ie.event.sort_order, ie.event.starts_at))
    return InvitationGuestOut(
        code=inv.code, display_name=guest_display_name(inv), first_name=inv.guest.first_name,
        greeting=guest_greeting(inv),
        kind=inv.kind, max_seats=inv.max_seats, personal_message=inv.personal_message,
        events=[GuestEventOut(**EventPublic.model_validate(ie.event).model_dump(), seats_allowed=ie.seats_allowed)
                for ie in events],
    )


@router.get("/{code}/qr.svg")
def qr(code: str, k: str | None = Query(default=None, max_length=128), db: Session = Depends(get_db)) -> Response:
    inv = _find(db, code, k)
    payload = svc.qr_payload(db, inv)
    if payload is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NOT_FOUND)
    return Response(qr_svg(payload), media_type="image/svg+xml", headers=PRIVATE)


@router.get("/{code}/pdf")
def pdf(code: str, k: str | None = Query(default=None, max_length=128), db: Session = Depends(get_db)) -> Response:
    inv = _find(db, code, k)
    payload = svc.qr_payload(db, inv)
    if payload is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NOT_FOUND)
    return Response(
        invitation_pdf(inv, payload), media_type="application/pdf",
        headers={**PRIVATE, "Content-Disposition": f'attachment; filename="invitation-{inv.code}.pdf"'},
    )
