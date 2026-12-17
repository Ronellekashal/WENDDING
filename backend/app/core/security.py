"""Sécurité de l'espace équipe : mots de passe (Argon2), sessions (JWT signé), chiffrement des liens."""
import base64
import hashlib
import threading
import time
import uuid
from datetime import UTC, datetime, timedelta

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError
from cryptography.fernet import Fernet, InvalidToken

from app.core.config import get_settings

_hasher = PasswordHasher()  # paramètres recommandés par argon2-cffi (Argon2id)
JWT_ALGORITHM = "HS256"
JWT_AUDIENCE = "he2027-team"
MIN_PASSWORD_LENGTH = 10


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return _hasher.verify(password_hash, password)
    except (VerificationError, InvalidHashError):
        return False


def password_needs_rehash(password_hash: str) -> bool:
    return _hasher.check_needs_rehash(password_hash)


# Hachage factice : on vérifie quand même un mot de passe quand l'e-mail est inconnu,
# pour que le temps de réponse ne révèle pas quels comptes existent.
_DUMMY_HASH = _hasher.hash("compte-inexistant")


def verify_dummy(password: str) -> None:
    verify_password(password, _DUMMY_HASH)


def create_session_token(user_id: uuid.UUID, role: str) -> tuple[str, datetime]:
    settings = get_settings()
    expires = datetime.now(UTC) + timedelta(hours=settings.session_hours)
    payload = {"sub": str(user_id), "role": role, "aud": JWT_AUDIENCE, "exp": expires, "iat": datetime.now(UTC)}
    return jwt.encode(payload, settings.secret_key, algorithm=JWT_ALGORITHM), expires


def decode_session_token(token: str) -> dict | None:
    try:
        return jwt.decode(
            token, get_settings().secret_key, algorithms=[JWT_ALGORITHM], audience=JWT_AUDIENCE,
            options={"require": ["sub", "exp", "aud"]},
        )
    except jwt.PyJWTError:
        return None


def _fernet() -> Fernet:
    digest = hashlib.sha256(f"invitation-links:{get_settings().secret_key}".encode()).digest()
    return Fernet(base64.urlsafe_b64encode(digest))


def encrypt_secret(value: str) -> str:
    return _fernet().encrypt(value.encode()).decode()


def decrypt_secret(value: str) -> str | None:
    try:
        return _fernet().decrypt(value.encode()).decode()
    except InvalidToken:
        return None


class LoginThrottle:
    """Bloque un compte quelques minutes après plusieurs échecs (mémoire du processus)."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._failures: dict[str, list[float]] = {}

    def _window(self) -> float:
        return get_settings().login_lockout_minutes * 60

    def is_locked(self, key: str) -> bool:
        now = time.monotonic()
        with self._lock:
            recent = [t for t in self._failures.get(key, []) if now - t < self._window()]
            self._failures[key] = recent
            return len(recent) >= get_settings().login_max_failures

    def failure(self, key: str) -> None:
        with self._lock:
            self._failures.setdefault(key, []).append(time.monotonic())

    def success(self, key: str) -> None:
        with self._lock:
            self._failures.pop(key, None)

    def reset(self) -> None:
        with self._lock:
            self._failures.clear()


login_throttle = LoginThrottle()
