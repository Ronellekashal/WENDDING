"""Commandes d'administration : python -m app.cli <seed|check-schedule>"""
import sys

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


def main(argv: list[str]) -> int:
    command = argv[1] if len(argv) > 1 else ""
    if command == "seed":
        with SessionLocal() as db:
            seed.run(db)
        print("Données initiales chargées.")
        return check_schedule()
    if command == "check-schedule":
        return check_schedule()
    print(__doc__)
    return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv))
