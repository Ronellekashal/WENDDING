from sqlalchemy import select

from app.core.config import get_settings
from app.models import Event
from app.services.schedule import find_overlaps


def test_civil_and_religious_overlap_is_flagged(db):
    overlaps = find_overlaps(list(db.scalars(select(Event))))
    assert len(overlaps) == 1
    o = overlaps[0]
    assert {o.first, o.second} == {"Mariage civil", "Mariage religieux"}
    assert o.minutes == 120
    assert o.same_venue is False
    tz = get_settings().tz
    assert o.starts_at.astimezone(tz).hour == 12 and o.ends_at.astimezone(tz).hour == 14
    assert "12:00" in o.message() and "14:00" in o.message()


def test_events_endpoint_lists_three_ceremonies_in_order(client):
    r = client.get("/api/v1/events")
    assert r.status_code == 200
    events = r.json()
    assert [e["slug"] for e in events] == ["mariage-civil", "mariage-religieux", "soiree-dansante"]
    party = events[2]
    assert party["dress_code"] == "Noir"
    assert party["ends_at"] is None
    assert party["starts_at"] == "2027-02-19T20:00:00+02:00"  # heure de Lubumbashi
    assert events[0]["starts_at"] == "2027-02-19T10:00:00+02:00"
    assert events[0]["ends_at"] == "2027-02-19T14:00:00+02:00"
    # Lieu non vérifié : pas d'itinéraire proposé (on n'invente pas de coordonnées)
    assert party["location_verified"] is False and party["directions_url"] is None


def test_directions_url_after_verification(client, db):
    event = db.scalars(select(Event).where(Event.slug == "mariage-civil")).one()
    event.latitude, event.longitude, event.location_verified = -11.66, 27.48, True
    db.flush()
    data = client.get("/api/v1/events/mariage-civil").json()
    assert data["directions_url"] == "https://www.google.com/maps/dir/?api=1&destination=-11.660000,27.480000"


def test_unknown_event_returns_404(client):
    assert client.get("/api/v1/events/inconnu").status_code == 404


def test_public_settings_never_leak_private_or_guest_data(client):
    keys = {s["key"] for s in client.get("/api/v1/settings/public").json()}
    assert "gifts.title" in keys and "wedding.couple" in keys
    assert "gifts.methods" not in keys          # coordonnées de contribution : invités uniquement
    assert "rsvp.deadline" not in keys
    assert "drinks.servings_per_guest" not in keys


def test_health(client):
    assert client.get("/health").json() == {"status": "ok", "database": "ok"}
