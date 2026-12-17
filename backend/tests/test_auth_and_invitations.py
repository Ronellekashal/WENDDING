"""Phase 3 : comptes de l'équipe, création d'invitations, lien secret, QR et PDF."""
import pytest
from sqlalchemy import select

from app.core.codes import verify_qr_payload
from app.core.config import get_settings
from app.core.security import hash_password, login_throttle
from app.models import AuditLog, Invitation, QrCode, User
from app.models.enums import InvitationStatus, UserRole
from app.services import invitations as svc

PASSWORD = "un-mot-de-passe-solide"


@pytest.fixture(autouse=True)
def _reset_throttle():
    login_throttle.reset()
    yield
    login_throttle.reset()


def make_user(db, role=UserRole.COORDINATOR, email="coord@example.com", active=True) -> User:
    u = User(email=email, full_name="Équipe", role=role, password_hash=hash_password(PASSWORD), is_active=active)
    db.add(u)
    db.flush()
    return u


def auth(client, email="coord@example.com") -> dict:
    r = client.post("/api/v1/auth/login", json={"email": email, "password": PASSWORD})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


NEW = {
    "guest": {"first_name": "Marie", "last_name": "Ilunga", "display_name": "Famille Ilunga",
              "phone": "+243 970 000 111"},
    "max_seats": 4,
    "personal_message": "Nous serions honorés de votre présence.",
    "events": [{"slug": "mariage-religieux", "seats": 4}, {"slug": "soiree-dansante", "seats": 2}],
}


def create(client, headers, body=NEW) -> dict:
    r = client.post("/api/v1/admin/invitations", json=body, headers=headers)
    assert r.status_code == 201, r.text
    return r.json()


def token_of(link: str) -> str:
    return link.split("?k=")[1]


# --- Connexion ----------------------------------------------------------------

def test_login_and_me(client, db):
    make_user(db)
    headers = auth(client, "COORD@example.com ")
    me = client.get("/api/v1/auth/me", headers=headers).json()
    assert me["email"] == "coord@example.com" and me["role"] == "coordinator"
    assert db.scalar(select(AuditLog).where(AuditLog.action == "auth.login")) is not None


def test_login_wrong_password_and_unknown_email_same_message(client, db):
    make_user(db)
    a = client.post("/api/v1/auth/login", json={"email": "coord@example.com", "password": "faux-mot-de-passe"})
    b = client.post("/api/v1/auth/login", json={"email": "personne@example.com", "password": "faux-mot-de-passe"})
    assert a.status_code == b.status_code == 401
    assert a.json() == b.json()


def test_login_lockout_after_repeated_failures(client, db):
    make_user(db)
    for _ in range(get_settings().login_max_failures):
        client.post("/api/v1/auth/login", json={"email": "coord@example.com", "password": "mauvais"})
    r = client.post("/api/v1/auth/login", json={"email": "coord@example.com", "password": PASSWORD})
    assert r.status_code == 429


def test_inactive_user_cannot_login(client, db):
    make_user(db, active=False)
    r = client.post("/api/v1/auth/login", json={"email": "coord@example.com", "password": PASSWORD})
    assert r.status_code == 401


def test_admin_routes_require_session_and_role(client, db):
    assert client.get("/api/v1/admin/invitations").status_code == 401
    assert client.get("/api/v1/admin/invitations", headers={"Authorization": "Bearer abc"}).status_code == 401
    make_user(db, role=UserRole.RECEPTION, email="accueil@example.com")
    assert client.get("/api/v1/admin/invitations", headers=auth(client, "accueil@example.com")).status_code == 403
    make_user(db, role=UserRole.ADMIN, email="admin@example.com")
    assert client.get("/api/v1/admin/invitations", headers=auth(client, "admin@example.com")).status_code == 200


# --- Création -----------------------------------------------------------------

def test_create_invitation(client, db):
    make_user(db)
    out = create(client, auth(client))
    assert out["code"].startswith("HE2027-") and out["status"] == "generated" and out["kind"] == "family"
    assert out["guest"]["phone"] == "+243970000111"
    assert [e["slug"] for e in out["events"]] == ["mariage-religieux", "soiree-dansante"]
    assert out["link"].startswith(f"{get_settings().public_base_url}/invitation/{out['code']}?k=")
    inv = db.scalar(select(Invitation).where(Invitation.code == out["code"]))
    token = token_of(out["link"])
    assert token not in inv.access_token_hash and token not in (inv.access_token_encrypted or "")
    # Le lien reste retrouvable ensuite par l'équipe
    again = client.get(f"/api/v1/admin/invitations/{out['id']}", headers=auth(client)).json()
    assert again["link"] == out["link"]


@pytest.mark.parametrize("change, fragment", [
    ({"events": []}, None),
    ({"events": [{"slug": "soiree-dansante", "seats": 5}]}, "plus de places"),
    ({"events": [{"slug": "soiree-dansante", "seats": 1}, {"slug": "soiree-dansante", "seats": 1}]}, "deux fois"),
    ({"events": [{"slug": "brunch", "seats": 1}]}, "inconnue"),
    ({"guest": {**NEW["guest"], "phone": "0970000111"}}, "international"),
    ({"kind": "couple"}, "couple vaut 2 places"),
    ({"kind": "individual"}, "individuelle vaut 1 place"),
    ({"guest": {**NEW["guest"], "partner_first_name": "Jean"}, "kind": "family"}, "conjoint"),
])
def test_create_invitation_validation(client, db, change, fragment):
    make_user(db)
    r = client.post("/api/v1/admin/invitations", json={**NEW, **change}, headers=auth(client))
    assert r.status_code == 422
    if fragment:
        assert fragment in r.text


COUPLE = {
    "guest": {"first_name": "Jean", "partner_first_name": "Marie", "last_name": "Ilunga"},
    "max_seats": 2,
    "events": [{"slug": "mariage-civil", "seats": 2}, {"slug": "soiree-dansante", "seats": 2}],
}


def test_couple_invitation(client, db):
    make_user(db)
    headers = auth(client)
    out = create(client, headers, COUPLE)
    assert out["kind"] == "couple" and out["max_seats"] == 2
    assert out["guest"]["partner_first_name"] == "Marie"
    body = client.get(f"/api/v1/invitations/{out['code']}", params={"k": token_of(out["link"])}).json()
    assert body["display_name"] == "Jean & Marie Ilunga"
    assert body["greeting"] == "Jean & Marie"
    assert body["kind"] == "couple"


@pytest.mark.parametrize("guest, max_seats, kind, expected", [
    ({"first_name": "Jean", "last_name": "Ilunga"}, 2, None, ("couple", "M. et Mme Ilunga")),
    ({"first_name": "Jean", "last_name": "Ilunga", "display_name": "Pasteur et Mme Ilunga"}, 2, "couple",
     ("couple", "Pasteur et Mme Ilunga")),
    ({"first_name": "Jean", "last_name": "Ilunga"}, 1, None, ("individual", "Jean Ilunga")),
    ({"first_name": "Jean", "last_name": "Ilunga"}, 5, None, ("family", "Famille Ilunga")),
])
def test_default_kind_and_address(client, db, guest, max_seats, kind, expected):
    make_user(db)
    body = {"guest": guest, "max_seats": max_seats, "events": [{"slug": "soiree-dansante", "seats": 1}]}
    if kind:
        body["kind"] = kind
    out = create(client, auth(client), body)
    view = client.get(f"/api/v1/invitations/{out['code']}", params={"k": token_of(out["link"])}).json()
    assert (out["kind"], view["display_name"]) == expected


# --- Accès de l'invité ----------------------------------------------------------

def test_guest_view_with_link(client, db):
    make_user(db)
    out = create(client, auth(client))
    r = client.get(f"/api/v1/invitations/{out['code']}", params={"k": token_of(out["link"])})
    assert r.status_code == 200
    assert r.headers["cache-control"].startswith("no-store")
    body = r.json()
    assert body["display_name"] == "Famille Ilunga"
    assert [(e["slug"], e["seats_allowed"]) for e in body["events"]] == [("mariage-religieux", 4), ("soiree-dansante", 2)]
    assert "phone" not in r.text and "+243" not in r.text
    inv = db.scalar(select(Invitation).where(Invitation.code == out["code"]))
    assert inv.status == InvitationStatus.OPENED and inv.open_count == 1


@pytest.mark.parametrize("params", [{}, {"k": "faux-jeton"}, {"k": "x" * 129}])
def test_guest_view_refused_without_valid_token(client, db, params):
    make_user(db)
    out = create(client, auth(client))
    r = client.get(f"/api/v1/invitations/{out['code']}", params=params)
    assert r.status_code in (404, 422)
    unknown = client.get("/api/v1/invitations/HE2027-ZZZZZ", params={"k": token_of(out["link"])})
    assert unknown.status_code == 404
    if r.status_code == 404:
        assert r.json() == unknown.json()


def test_regenerate_invalidates_old_link_and_qr(client, db):
    make_user(db)
    headers = auth(client)
    out = create(client, headers)
    old_token = token_of(out["link"])
    old_qr = db.scalars(select(QrCode).where(QrCode.invitation_id == out["id"])).one()
    new = client.post(f"/api/v1/admin/invitations/{out['id']}/regenerate", headers=headers).json()
    assert new["link"] != out["link"]
    assert client.get(f"/api/v1/invitations/{out['code']}", params={"k": old_token}).status_code == 404
    assert client.get(f"/api/v1/invitations/{out['code']}", params={"k": token_of(new["link"])}).status_code == 200
    db.refresh(old_qr)
    assert old_qr.revoked_at is not None
    assert len(db.scalars(select(QrCode).where(QrCode.invitation_id == out["id"], QrCode.revoked_at.is_(None))).all()) == 1


def test_cancelled_invitation_no_longer_opens(client, db):
    make_user(db)
    headers = auth(client)
    out = create(client, headers)
    assert client.post(f"/api/v1/admin/invitations/{out['id']}/cancel", headers=headers).json()["status"] == "cancelled"
    assert client.get(f"/api/v1/invitations/{out['code']}", params={"k": token_of(out["link"])}).status_code == 404


def test_mark_sent(client, db):
    make_user(db)
    headers = auth(client)
    out = create(client, headers)
    sent = client.post(f"/api/v1/admin/invitations/{out['id']}/mark-sent", headers=headers).json()
    assert sent["status"] == "sent" and sent["sent_at"]


# --- QR et PDF ------------------------------------------------------------------

def test_qr_payload_is_signed_and_verifiable(client, db):
    make_user(db)
    out = create(client, auth(client))
    inv = db.scalar(select(Invitation).where(Invitation.code == out["code"]))
    payload = svc.qr_payload(db, inv)
    assert verify_qr_payload(payload, get_settings().secret_key) == out["code"]
    assert verify_qr_payload(payload[:-1] + ("0" if payload[-1] != "0" else "1"), get_settings().secret_key) is None


def test_documents(client, db):
    make_user(db)
    headers = auth(client)
    out = create(client, headers)
    k = {"k": token_of(out["link"])}
    svg = client.get(f"/api/v1/invitations/{out['code']}/qr.svg", params=k)
    assert svg.status_code == 200 and svg.headers["content-type"].startswith("image/svg+xml") and "<svg" in svg.text
    pdf = client.get(f"/api/v1/invitations/{out['code']}/pdf", params=k)
    assert pdf.status_code == 200 and pdf.content.startswith(b"%PDF")
    assert client.get(f"/api/v1/invitations/{out['code']}/pdf", params={"k": "faux"}).status_code == 404
    png = client.get(f"/api/v1/admin/invitations/{out['id']}/qr.png", headers=headers)
    assert png.status_code == 200 and png.content.startswith(b"\x89PNG")
    assert client.get(f"/api/v1/admin/invitations/{out['id']}/pdf", headers=headers).content.startswith(b"%PDF")
