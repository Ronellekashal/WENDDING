"""Commandes d'administration :
  python -m app.cli seed
  python -m app.cli check-schedule
  python -m app.cli set-location <slug> <latitude> <longitude> [lien Google Maps]
      Enregistre les coordonnées VÉRIFIÉES d'un lieu : la carte et l'itinéraire apparaissent alors sur le site.
      Exemple : python -m app.cli set-location soiree-dansante -11.6xxxxx 27.4xxxxx
"""
import sys
from decimal import Decimal, InvalidOperation

from sqlalchemy import select

from app import seed
from app.db.session import SessionLocal
from app.models import Event
from app.services.schedule import find_overlaps


def check_schedule() -> int:
    with SessionLocal() as db:
        overlaps = find_overlaps(list(db.scalars(select(Event))))
    if not overlaps:
        print("Aucun chevauchement dans le programme.")
    for o in overlaps:
        print("⚠ ", o.message())
    return 0


def set_location(slug: str, lat: str, lng: str, maps_url: str | None = None) -> int:
    try:
        latitude, longitude = Decimal(lat), Decimal(lng)
    except InvalidOperation:
        print("Coordonnées invalides : utilisez des nombres décimaux, ex. -11.664 27.479")
        return 1
    if not (-90 <= latitude <= 90 and -180 <= longitude <= 180):
        print("Coordonnées hors limites.")
        return 1
    with SessionLocal() as db:
        event = db.scalar(select(Event).where(Event.slug == slug))
        if event is None:
            print(f"Cérémonie inconnue : {slug}. Choix : mariage-civil, mariage-religieux, soiree-dansante")
            return 1
        event.latitude, event.longitude, event.location_verified = latitude, longitude, True
        if maps_url:
            event.maps_url = maps_url
        db.commit()
    print(f"Lieu de « {event.name} » vérifié : {latitude}, {longitude}")
    return 0


def main(argv: list[str]) -> int:
    command = argv[1] if len(argv) > 1 else ""
    if command == "seed":
        with SessionLocal() as db:
            seed.run(db)
        print("Données initiales chargées.")
        return check_schedule()
    if command == "check-schedule":
        return check_schedule()
    if command == "set-location" and len(argv) in (5, 6):
        return set_location(*argv[2:])
    print(__doc__)
    return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv))
