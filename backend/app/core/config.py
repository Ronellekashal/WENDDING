"""Configuration centralisée, lue depuis les variables d'environnement (.env)."""
from functools import lru_cache
from typing import Annotated
from zoneinfo import ZoneInfo

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "HERVÉ & ESTHER WEDDING 2027"
    environment: str = "development"
    database_url: str = "postgresql+psycopg://wedding:wedding@localhost:5432/wedding"
    # Clé utilisée pour signer les QR codes et les jetons. À remplacer en production.
    secret_key: str = "change-me-in-production-dev-only-key-0000"
    # URL publique du site : sert à construire les liens d'invitation.
    public_base_url: str = "http://localhost:3000"
    timezone: str = "Africa/Lubumbashi"
    # Adresses autorisées, séparées par des virgules (ex. https://wendding.vercel.app,https://herve-esther.com)
    cors_origins: Annotated[list[str], NoDecode] = ["http://localhost:3000"]
    # Durée d'une session de l'équipe (connexion à l'espace d'administration).
    session_hours: int = 12
    # Protection contre les essais de mot de passe à répétition.
    login_max_failures: int = 5
    login_lockout_minutes: int = 15

    @field_validator("database_url")
    @classmethod
    def _psycopg_driver(cls, v: str) -> str:
        """Render, Railway… fournissent « postgres:// » ou « postgresql:// » : on précise le pilote psycopg 3."""
        for prefix in ("postgres://", "postgresql://"):
            if v.startswith(prefix):
                return "postgresql+psycopg://" + v[len(prefix):]
        return v

    @field_validator("cors_origins", mode="before")
    @classmethod
    def _split_origins(cls, v):
        if isinstance(v, str):
            v = [o for o in (s.strip() for s in v.split(",")) if o]
        return [o.rstrip("/") for o in v]

    @field_validator("public_base_url")
    @classmethod
    def _no_trailing_slash(cls, v: str) -> str:
        return v.strip().rstrip("/")

    @model_validator(mode="after")
    def _secret_key_in_production(self) -> "Settings":
        if self.environment == "production" and (
            self.secret_key == "change-me-in-production-dev-only-key-0000" or len(self.secret_key) < 32
        ):
            raise ValueError("SECRET_KEY doit être définie (32 caractères minimum) en production.")
        return self

    @property
    def tz(self) -> ZoneInfo:
        return ZoneInfo(self.timezone)


@lru_cache
def get_settings() -> Settings:
    return Settings()
