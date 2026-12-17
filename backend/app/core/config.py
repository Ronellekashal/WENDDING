"""Configuration centralisée, lue depuis les variables d'environnement (.env)."""
from functools import lru_cache
from zoneinfo import ZoneInfo

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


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
    cors_origins: list[str] = ["http://localhost:3000"]
    # Durée d'une session de l'équipe (connexion à l'espace d'administration).
    session_hours: int = 12
    # Protection contre les essais de mot de passe à répétition.
    login_max_failures: int = 5
    login_lockout_minutes: int = 15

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
