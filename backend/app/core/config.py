"""Configuration centralisée, lue depuis les variables d'environnement (.env)."""
from functools import lru_cache
from zoneinfo import ZoneInfo

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "HERVÉ & ESTHER WEDDING 2027"
    environment: str = "development"
    database_url: str = "postgresql+psycopg://wedding:wedding@localhost:5432/wedding"
    # Clé utilisée pour signer les QR codes et les jetons. À remplacer en production.
    secret_key: str = "change-me-in-production"
    # URL publique du site : sert à construire les liens d'invitation.
    public_base_url: str = "http://localhost:3000"
    timezone: str = "Africa/Lubumbashi"
    cors_origins: list[str] = ["http://localhost:3000"]

    @property
    def tz(self) -> ZoneInfo:
        return ZoneInfo(self.timezone)


@lru_cache
def get_settings() -> Settings:
    return Settings()
