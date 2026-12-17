"""Commandes d'administration :
  python -m app.cli seed
  python -m app.cli check-schedule
  python -m app.cli set-location <slug> <latitude> <longitude> [lien Google Maps]
      Enregistre les coordonnées VÉRIFIÉES d'un lieu : la carte et l'itinéraire apparaissent alors sur le site.
      Exemple : python -m app.cli set-location soiree-dansante -11.6xxxxx 27.4xxxxx
  python -m app.cli create-user <e-mail> "<Nom complet>" <rôle>
      Crée un compte de l'équipe. Rôles : admin, coordinator, reception, photographer.
      Le mot de passe est demandé (saisie masquée) ou lu dans la variable NEW_USER_PASSWORD.
  python -m app.cli set-password <e-mail>
      Change le mot de passe d'un compte (même saisie).
"""
import getpass
import os
import sys
from decimal import Decimal, InvalidOperation

from sqlalchemy import select

from app import seed
from app.db.session import SessionLocal
from app.core.security import MIN_PASSWORD_LENGTH, hash_password
from app.models import Event, User
from app.models.enums import UserRole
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


def _ask_password() -> str | None:
    password = os.environ.get("NEW_USER_PASSWORD")
    if password is None:
        password = getpass.getpass("Mot de passe : ")
        if getpass.getpass("Confirmer : ") != password:
            print("Les deux saisies diffèrent.")
            return None
    if len(password) < MIN_PASSWORD_LENGTH:
        print(f"Mot de passe trop court ({MIN_PASSWORD_LENGTH} caractères minimum).")
        return None
    return password


def create_user(email: str, full_name: str, role: str) -> int:
    try:
        user_role = UserRole(role)
    except ValueError:
        print("Rôle inconnu. Choix : " + ", ".join(r.value for r in UserRole))
        return 1
    email = email.strip().lower()
    with SessionLocal() as db:
        if db.scalar(select(User).where(User.email == email)):
            print("Un compte existe déjà avec cet e-mail.")
            return 1
        password = _ask_password()
        if password is None:
            return 1
        db.add(User(email=email, full_name=full_name.strip(), role=user_role, password_hash=hash_password(password)))
        db.commit()
    print(f"Compte créé : {email} ({user_role.value})")
    return 0


def set_password(email: str) -> int:
    with SessionLocal() as db:
        user = db.scalar(select(User).where(User.email == email.strip().lower()))
        if user is None:
            print("Aucun compte avec cet e-mail.")
            return 1
        password = _ask_password()
        if password is None:
            return 1
        user.password_hash = hash_password(password)
        db.commit()
    print("Mot de passe mis à jour.")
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
    if command == "create-user" and len(argv) == 5:
        return create_user(*argv[2:])
    if command == "set-password" and len(argv) == 3:
        return set_password(argv[2])
    print(__doc__)
    return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv))
