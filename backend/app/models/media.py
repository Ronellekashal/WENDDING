import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text, BigInteger
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.models._common import created_at, str_enum, updated_at, uuid_pk
from app.models.enums import AlbumCategory, MediaType, Visibility


class Album(Base):
    __tablename__ = "albums"

    id: Mapped[uuid.UUID] = uuid_pk()
    slug: Mapped[str] = mapped_column(String(80), unique=True, nullable=False)
    title: Mapped[str] = mapped_column(String(150), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    category: Mapped[AlbumCategory] = mapped_column(str_enum(AlbumCategory, "album_category"), nullable=False)
    event_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("events.id", ondelete="SET NULL"))
    visibility: Mapped[Visibility] = mapped_column(
        str_enum(Visibility, "album_visibility"), nullable=False, server_default=Visibility.GUESTS.value
    )
    allow_download: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="true")
    is_published: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="false")
    # Pas de FK vers photos pour éviter un cycle ; validé côté application.
    cover_photo_id: Mapped[uuid.UUID | None] = mapped_column()
    sort_order: Mapped[int] = mapped_column(Integer, nullable=False, server_default="0")
    created_at: Mapped[datetime] = created_at()
    updated_at: Mapped[datetime] = updated_at()


class Photo(Base):
    """Photo ou vidéo. Les fichiers sont dans Cloudinary / S3 ; on ne stocke que la clé et les métadonnées."""

    __tablename__ = "photos"

    id: Mapped[uuid.UUID] = uuid_pk()
    album_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("albums.id", ondelete="CASCADE"), nullable=False, index=True)
    media_type: Mapped[MediaType] = mapped_column(
        str_enum(MediaType, "media_type"), nullable=False, server_default=MediaType.PHOTO.value
    )
    storage_key: Mapped[str] = mapped_column(String(500), unique=True, nullable=False)
    thumbnail_key: Mapped[str | None] = mapped_column(String(500))
    width: Mapped[int | None] = mapped_column(Integer)
    height: Mapped[int | None] = mapped_column(Integer)
    duration_seconds: Mapped[int | None] = mapped_column(Integer)
    size_bytes: Mapped[int | None] = mapped_column(BigInteger)
    caption: Mapped[str | None] = mapped_column(String(300))
    taken_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    is_hidden: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="false")
    sort_order: Mapped[int] = mapped_column(Integer, nullable=False, server_default="0")
    uploaded_by_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))
    created_at: Mapped[datetime] = created_at()
    updated_at: Mapped[datetime] = updated_at()
