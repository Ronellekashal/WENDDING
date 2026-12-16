import re

from app.core.codes import (
    generate_access_token, generate_invitation_code, hash_token, sign_qr_payload, tokens_match,
    verify_qr_payload,
)


def test_invitation_code_format():
    codes = {generate_invitation_code() for _ in range(500)}
    assert all(re.fullmatch(r"HE2027-[2-9A-HJKMNP-TV-Z]{5}", c) for c in codes)
    assert len(codes) > 490  # pas de collisions massives


def test_access_token_is_hashed_and_verifiable():
    token = generate_access_token()
    stored = hash_token(token)
    assert token not in stored and len(stored) == 64
    assert tokens_match(token, stored)
    assert not tokens_match(token + "x", stored)


def test_qr_payload_signature():
    payload = sign_qr_payload("HE2027-X8K29", "n0nce", "secret")
    assert verify_qr_payload(payload, "secret") == "HE2027-X8K29"
    assert verify_qr_payload(payload, "autre-secret") is None
    forged = payload.replace("X8K29", "X8K22")
    assert verify_qr_payload(forged, "secret") is None
    assert verify_qr_payload("n'importe quoi", "secret") is None
