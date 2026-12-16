"""Données initiales (idempotent : relançable sans créer de doublons).

Aucune coordonnée GPS ni information de paiement n'est inventée :
- les coordonnées des lieux restent vides (location_verified = false) jusqu'à vérification ;
- les modalités de contribution sont à compléter dans l'administration.
"""
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models import Drink, Event, Setting
from app.models.enums import EventKind

TZ = get_settings().tz
DAY = (2027, 2, 19)


def at(hour: int, minute: int = 0) -> datetime:
    return datetime(*DAY, hour, minute, tzinfo=TZ)


EVENTS = [
    {
        "slug": "mariage-civil", "kind": EventKind.CIVIL, "name": "Mariage civil", "sort_order": 1,
        "starts_at": at(10), "ends_at": at(14),
        "venue_name": "Chapiteau Shekinah", "address": "Golf Météo, Lubumbashi",
        "dress_code": "Rouge bordeaux, vert olive et rose pâle",
        "theme": {"primary": "#6D1A36", "secondary": "#6B7445", "accent": "#F2D7D9",
                  "background": "#FBF7F2", "text": "#2B1B1F"},
        "has_seating": False, "has_drinks": False,
    },
    {
        "slug": "mariage-religieux", "kind": EventKind.RELIGIOUS, "name": "Mariage religieux", "sort_order": 2,
        "starts_at": at(12), "ends_at": at(14),
        "venue_name": "Temple Chapelle de Vainqueur", "address": "Rwashi, route Kiwele, Lubumbashi",
        "dress_code": "Aucun dress code imposé",
        "theme": {"primary": "#B8975A", "secondary": "#E9DCC3", "accent": "#FFFFFF",
                  "background": "#FFFDF8", "text": "#2F2A26"},
        "has_seating": False, "has_drinks": False,
    },
    {
        "slug": "soiree-dansante", "kind": EventKind.PARTY, "name": "Soirée dansante", "sort_order": 3,
        "starts_at": at(20), "ends_at": None,
        "venue_name": "Chapiteau Shekinah", "address": "Golf Météo, Lubumbashi",
        "dress_code": "Noir",
        "theme": {"primary": "#0B0B0C", "secondary": "#C9A55C", "accent": "#E8D9B5",
                  "background": "#0B0B0C", "text": "#F5EFE3"},
        "has_seating": True, "has_drinks": True,
    },
]

DRINKS = [
    ("Coca-Cola", "soft", "bouteille"), ("Fanta", "soft", "bouteille"), ("Sprite", "soft", "bouteille"),
    ("Eau minérale", "water", "bouteille"), ("Jus de fruits", "juice", "bouteille"),
]

# (clé, valeur, portée, description)
SETTINGS = [
    ("wedding.couple", {"first": "Hervé", "second": "Esther", "display": "HERVÉ & ESTHER"}, "public", "Noms affichés"),
    ("wedding.date", "2027-02-19", "public", "Date du mariage"),
    ("wedding.tagline", "Deux cœurs, une promesse, un seul chemin.", "public", "Phrase romantique de l'accueil"),
    ("rsvp.deadline", "2027-02-05T23:59:00+02:00", "guests", "Date limite de réponse / modification (À CONFIRMER)"),
    ("gifts.title", "Votre présence est notre plus beau cadeau", "public", "Titre de la rubrique cadeaux"),
    ("gifts.message",
     "Votre présence à nos côtés est le plus précieux des présents. Pour ceux qui souhaiteraient "
     "néanmoins nous gâter, une contribution en espèces nous aidera à bâtir notre foyer.",
     "public", "Message de la rubrique cadeaux"),
    # Coordonnées de réception : visibles seulement par les invités munis d'une invitation valide.
    ("gifts.methods", [], "guests", "Modalités de contribution — À COMPLÉTER par l'administration"),
    ("gifts.remote_enabled", False, "guests", "Afficher l'option de contribution à distance"),
    ("drinks.servings_per_guest", 2, "private", "Nombre de boissons prévues par invité à la soirée"),
    ("site.memories_mode", False, "public", "Après le mariage : le site devient un album souvenir"),
]


def run(db: Session) -> None:
    for data in EVENTS:
        event = db.scalar(select(Event).where(Event.slug == data["slug"]))
        if event is None:
            db.add(Event(**data))
    for order, (name, category, unit) in enumerate(DRINKS, start=1):
        if db.scalar(select(Drink).where(Drink.name == name)) is None:
            db.add(Drink(name=name, category=category, unit_label=unit, sort_order=order))
    for key, value, scope, description in SETTINGS:
        if db.get(Setting, key) is None:
            db.add(Setting(key=key, value=value, scope=scope, description=description))
    db.commit()
