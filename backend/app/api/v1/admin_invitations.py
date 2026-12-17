"""Gestion des invitations par l'équipe (administrateurs et coordinateurs)."""
import uuid

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import client_ip, require_roles
from app.db.session import get_db
from app.models import Guest, Invitation, User
from app.models.enums import InvitationStatus, UserRole
from app.schemas.invitation import (
    GuestOut, InvitationAdminOut, InvitationCreate, InvitationEventOut,
)
from app.services import invitations as svc
from app.services.documents import invitation_pdf, qr_png

router = APIRouter(prefix="/admin/invitations", tags=["invitations (équipe)"])
manager = require_roles(UserRole.COORDINATOR)
PRIVATE = {"Cache-Control": "no-store", "X-Robots-Tag": "noindex"}


def to_out(inv: Invitation, token: str | None = None) -> InvitationAdminOut:
    events = sorted(inv.events, key=lambda ie: (ie.event.sort_order, ie.event.starts_at))
    return InvitationAdminOut(
        id=inv.id, code=inv.code, status=inv.status, kind=inv.kind, max_seats=inv.max_seats,
        personal_message=inv.personal_message, guest=GuestOut.model_validate(inv.guest),
        events=[InvitationEventOut(slug=ie.event.slug, name=ie.event.name, seats_allowed=ie.seats_allowed)
                for ie in events],
        link=svc.invitation_link(inv, token), open_count=inv.open_count, sent_at=inv.sent_at,
        first_opened_at=inv.first_opened_at, last_opened_at=inv.last_opened_at, created_at=inv.created_at,
    )


def _get(db: Session, invitation_id: uuid.UUID) -> Invitation:
    inv = db.scalar(select(Invitation).where(Invitation.id == invitation_id).options(*svc.load_options()))
    if inv is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Invitation introuvable.")
    return inv


@router.get("", response_model=list[InvitationAdminOut])
def list_invitations(response: Response, db: Session = Depends(get_db), _: User = Depends(manager)):
    response.headers.update(PRIVATE)
    rows = db.scalars(
        select(Invitation).join(Invitation.guest).options(*svc.load_options())
        .order_by(Invitation.created_at.desc(), Guest.last_name)
    )
    return [to_out(inv) for inv in rows]


@router.post("", response_model=InvitationAdminOut, status_code=status.HTTP_201_CREATED)
def create(body: InvitationCreate, request: Request, response: Response,
           db: Session = Depends(get_db), user: User = Depends(manager)):
    response.headers.update(PRIVATE)
    guest = Guest(**body.guest.model_dump())
    try:
        inv, token = svc.create_invitation(
            db, guest=guest, max_seats=body.max_seats, kind=body.kind,
            personal_message=body.personal_message, created_by_id=user.id,
            events={e.slug: e.seats for e in body.events},
        )
    except svc.InvitationError as exc:
        db.rollback()
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, str(exc)) from None
    db.commit()
    return to_out(_get(db, inv.id), token)


@router.get("/{invitation_id}", response_model=InvitationAdminOut)
def detail(invitation_id: uuid.UUID, response: Response, db: Session = Depends(get_db),
           _: User = Depends(manager)):
    response.headers.update(PRIVATE)
    return to_out(_get(db, invitation_id))


@router.post("/{invitation_id}/regenerate", response_model=InvitationAdminOut)
def regenerate(invitation_id: uuid.UUID, response: Response, db: Session = Depends(get_db),
               user: User = Depends(manager)):
    """Nouveau lien et nouveau QR : à utiliser si un lien a circulé. L'ancien cesse de fonctionner."""
    response.headers.update(PRIVATE)
    inv = _get(db, invitation_id)
    if inv.status == InvitationStatus.CANCELLED:
        raise HTTPException(status.HTTP_409_CONFLICT, "Invitation annulée.")
    token = svc.regenerate_access(db, inv, user.id)
    db.commit()
    return to_out(inv, token)


@router.post("/{invitation_id}/mark-sent", response_model=InvitationAdminOut)
def mark_sent(invitation_id: uuid.UUID, db: Session = Depends(get_db), user: User = Depends(manager)):
    inv = _get(db, invitation_id)
    svc.mark_sent(db, inv, user.id)
    db.commit()
    return to_out(inv)


@router.post("/{invitation_id}/cancel", response_model=InvitationAdminOut)
def cancel(invitation_id: uuid.UUID, db: Session = Depends(get_db), user: User = Depends(manager)):
    inv = _get(db, invitation_id)
    svc.cancel(db, inv, user.id)
    db.commit()
    return to_out(inv)


def _payload(db: Session, inv: Invitation) -> str:
    payload = svc.qr_payload(db, inv)
    if payload is None:
        raise HTTPException(status.HTTP_409_CONFLICT, "Aucun QR code actif pour cette invitation.")
    return payload


@router.get("/{invitation_id}/qr.png")
def qr(invitation_id: uuid.UUID, db: Session = Depends(get_db), _: User = Depends(manager)) -> Response:
    inv = _get(db, invitation_id)
    return Response(qr_png(_payload(db, inv)), media_type="image/png", headers=PRIVATE)


@router.get("/{invitation_id}/pdf")
def pdf(invitation_id: uuid.UUID, db: Session = Depends(get_db), _: User = Depends(manager)) -> Response:
    inv = _get(db, invitation_id)
    return Response(
        invitation_pdf(inv, _payload(db, inv)), media_type="application/pdf",
        headers={**PRIVATE, "Content-Disposition": f'attachment; filename="invitation-{inv.code}.pdf"'},
    )
