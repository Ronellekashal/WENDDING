"""Les règles critiques sont garanties par la base elle-même, pas seulement par l'API."""
import pytest
from sqlalchemy.exc import IntegrityError

from app.models import CheckIn, Companion, Drink, DrinkSelection, Gift, Invitation, Rsvp, TableAssignment
from app.models.enums import GiftMethod, RsvpStatus
from sqlalchemy import select

from tests import factories as f


def violated_constraint(exc: pytest.ExceptionInfo) -> str:
    """Nom de la contrainte violée, tel que renvoyé par PostgreSQL (aussi utilisé par l'API)."""
    return exc.value.orig.diag.constraint_name


def expect_violation(db, *objects, match: str | None = None):
    with pytest.raises(IntegrityError) as exc:
        with db.begin_nested():
            db.add_all(objects)
            db.flush()
    if match:
        assert match in violated_constraint(exc)


def expect_flush_violation(db, match: str):
    with pytest.raises(IntegrityError) as exc:
        with db.begin_nested():
            db.flush()
    assert match in violated_constraint(exc)


def test_invitation_code_must_be_unique(db):
    inv = f.invitation(db)
    f.invitation(db).code = inv.code
    expect_flush_violation(db, "uq_invitations_code")


def test_invitation_code_must_be_well_formed(db):
    f.invitation(db).code = "HE2027-OOOOO"  # lettre O interdite (ambiguë avec 0)
    expect_flush_violation(db, "code_format")


def test_event_seats_cannot_exceed_invitation(db):
    with pytest.raises(IntegrityError) as exc:
        with db.begin_nested():
            f.invitation(db, max_seats=2, events={"soiree-dansante": 3})
    assert violated_constraint(exc) == "seats_allowed_within_invitation"


def test_max_seats_cannot_shrink_below_usage(db):
    inv = f.invitation(db, max_seats=4, events={"soiree-dansante": 4})
    inv.max_seats = 3
    expect_flush_violation(db, "max_seats_not_below_usage")


def test_companions_limited_to_max_seats_minus_one(db):
    inv = f.invitation(db, max_seats=3, companions=2)
    expect_violation(db, Companion(invitation_id=inv.id, full_name="En trop"),
                     match="companions_within_invitation")


def test_rsvp_attendees_capped_and_consistent(db):
    inv = f.invitation(db, max_seats=2)
    ie = inv.events[0]
    expect_violation(db, Rsvp(invitation_event_id=ie.id, status=RsvpStatus.ATTENDING, attendees_count=3),
                     match="attendees_within_seats")
    # Refus avec des participants : incohérent
    expect_violation(db, Rsvp(invitation_event_id=ie.id, status=RsvpStatus.DECLINED, attendees_count=1),
                     match="attendees_match_status")
    db.add(Rsvp(invitation_event_id=ie.id, status=RsvpStatus.ATTENDING, attendees_count=2))
    db.flush()
    # Une seule réponse par invitation et par cérémonie
    expect_violation(db, Rsvp(invitation_event_id=ie.id, status=RsvpStatus.DECLINED, attendees_count=0))


def test_events_are_independent(db):
    inv = f.invitation(db, max_seats=2, events={"mariage-civil": 2, "soiree-dansante": 1})
    civil, party = sorted(inv.events, key=lambda e: e.seats_allowed, reverse=True)
    db.add(Rsvp(invitation_event_id=civil.id, status=RsvpStatus.ATTENDING, attendees_count=2))
    db.add(Rsvp(invitation_event_id=party.id, status=RsvpStatus.DECLINED, attendees_count=0))
    db.flush()


def test_double_check_in_is_impossible(db):
    inv = f.invitation(db, max_seats=2)
    event_id = inv.events[0].event_id
    db.add(CheckIn(invitation_id=inv.id, event_id=event_id, persons_count=2))
    db.flush()
    expect_violation(db, CheckIn(invitation_id=inv.id, event_id=event_id, persons_count=1))


def test_check_in_only_for_authorized_event(db):
    inv = f.invitation(db, max_seats=2, events={"mariage-civil": 2})
    party = f.event(db, "soiree-dansante")
    expect_violation(db, CheckIn(invitation_id=inv.id, event_id=party.id, persons_count=1),
                     match="fk_check_ins_invitation_event")


def test_check_in_persons_capped(db):
    inv = f.invitation(db, max_seats=2)
    expect_violation(db, CheckIn(invitation_id=inv.id, event_id=inv.events[0].event_id, persons_count=3),
                     match="check_in_within_seats")


def test_table_capacity_enforced(db):
    table = f.table(db, capacity=2)
    a = f.invitation(db, max_seats=2, companions=1)
    b = f.invitation(db, max_seats=1)
    db.add_all([
        TableAssignment(table_id=table.id, event_id=table.event_id, invitation_id=a.id, guest_id=a.guest_id),
        TableAssignment(table_id=table.id, event_id=table.event_id, invitation_id=a.id,
                        companion_id=a.companions[0].id),
    ])
    db.flush()
    expect_violation(db, TableAssignment(table_id=table.id, event_id=table.event_id,
                                         invitation_id=b.id, guest_id=b.guest_id), match="table_capacity")
    table.capacity = 1
    expect_flush_violation(db, "table_capacity")


def test_assignment_requires_matching_person_and_event(db):
    table = f.table(db, capacity=10)
    a = f.invitation(db, max_seats=2)
    b = f.invitation(db, max_seats=2)
    # L'invité de B ne peut pas être placé au titre de l'invitation A
    expect_violation(db, TableAssignment(table_id=table.id, event_id=table.event_id,
                                         invitation_id=a.id, guest_id=b.guest_id),
                     match="fk_table_assignments_invitation_guest")
    # Ni invité ni accompagnateur : refusé
    expect_violation(db, TableAssignment(table_id=table.id, event_id=table.event_id, invitation_id=a.id),
                     match="exactly_one_person")
    # Invitation non autorisée pour la cérémonie de la table
    civil_only = f.invitation(db, max_seats=1, events={"mariage-civil": 1})
    expect_violation(db, TableAssignment(table_id=table.id, event_id=table.event_id,
                                         invitation_id=civil_only.id, guest_id=civil_only.guest_id),
                     match="fk_table_assignments_invitation_event")


def test_same_person_cannot_sit_twice_at_same_event(db):
    t1, t2 = f.table(db, capacity=5, number=1), f.table(db, capacity=5, number=2)
    a = f.invitation(db, max_seats=2)
    db.add(TableAssignment(table_id=t1.id, event_id=t1.event_id, invitation_id=a.id, guest_id=a.guest_id))
    db.flush()
    expect_violation(db, TableAssignment(table_id=t2.id, event_id=t2.event_id,
                                         invitation_id=a.id, guest_id=a.guest_id))


def test_drink_quantities_capped_by_seats(db):
    inv = f.invitation(db, max_seats=2)
    drinks = list(db.scalars(select(Drink).order_by(Drink.sort_order)))
    event_id = inv.events[0].event_id
    db.add(DrinkSelection(invitation_id=inv.id, event_id=event_id, drink_id=drinks[0].id, quantity=1))
    db.flush()
    expect_violation(db, DrinkSelection(invitation_id=inv.id, event_id=event_id, drink_id=drinks[1].id,
                                        quantity=2), match="drinks_within_seats")


def test_gift_amount_and_currency_validated(db):
    expect_violation(db, Gift(donor_name="X", amount=-5, method=GiftMethod.CASH_ON_SITE),
                     match="amount_positive")
    expect_violation(db, Gift(donor_name="X", currency="BTC", method=GiftMethod.OTHER),
                     match="currency_values")


def test_deleting_invitation_cascades(db):
    inv = f.invitation(db, max_seats=3, companions=2)
    inv_id = inv.id
    db.delete(inv)
    db.flush()
    assert db.scalar(select(Companion).where(Companion.invitation_id == inv_id)) is None
    assert db.get(Invitation, inv_id) is None
