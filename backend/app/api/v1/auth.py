"""Connexion de l'équipe."""
from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import client_ip, current_user
from app.core.security import (
    create_session_token, hash_password, login_throttle, password_needs_rehash, verify_dummy,
    verify_password,
)
from app.db.session import get_db
from app.models import User
from app.schemas.invitation import LoginIn, SessionOut, UserOut
from app.services.invitations import audit

router = APIRouter(prefix="/auth", tags=["équipe"])
INVALID = "E-mail ou mot de passe incorrect."


@router.post("/login", response_model=SessionOut)
def login(body: LoginIn, request: Request, db: Session = Depends(get_db)) -> SessionOut:
    email = body.email.strip().lower()
    if login_throttle.is_locked(email):
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS,
                            "Trop de tentatives. Réessayez dans quelques minutes.")
    user = db.scalar(select(User).where(func.lower(User.email) == email))
    if user is None:
        verify_dummy(body.password)
        login_throttle.failure(email)
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, INVALID)
    if not verify_password(body.password, user.password_hash) or not user.is_active:
        login_throttle.failure(email)
        audit(db, "auth.login_failed", user_id=user.id, entity="user", entity_id=str(user.id), ip=client_ip(request))
        db.commit()
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, INVALID)
    login_throttle.success(email)
    if password_needs_rehash(user.password_hash):
        user.password_hash = hash_password(body.password)
    user.last_login_at = datetime.now(UTC)
    audit(db, "auth.login", user_id=user.id, entity="user", entity_id=str(user.id), ip=client_ip(request))
    db.commit()
    token, expires = create_session_token(user.id, user.role.value)
    return SessionOut(access_token=token, expires_at=expires, user=UserOut.model_validate(user))


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(current_user)) -> User:
    return user
