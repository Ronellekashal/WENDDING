"""Routes publiques (aucune authentification). Ne renvoient JAMAIS de données privées."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import Event, Setting
from app.schemas.event import EventPublic, SettingPublic

router = APIRouter(tags=["public"])


@router.get("/events", response_model=list[EventPublic])
def list_events(db: Session = Depends(get_db)) -> list[Event]:
    return list(db.scalars(select(Event).order_by(Event.sort_order, Event.starts_at)))


@router.get("/events/{slug}", response_model=EventPublic)
def get_event(slug: str, db: Session = Depends(get_db)) -> Event:
    event = db.scalar(select(Event).where(Event.slug == slug))
    if event is None:
        raise HTTPException(status_code=404, detail="Cérémonie introuvable")
    return event


@router.get("/settings/public", response_model=list[SettingPublic])
def public_settings(db: Session = Depends(get_db)) -> list[SettingPublic]:
    rows = db.scalars(select(Setting).where(Setting.scope == "public").order_by(Setting.key))
    return [SettingPublic(key=s.key, value=s.value) for s in rows]
