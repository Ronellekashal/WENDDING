"""Génération des identifiants d'invitation et des jetons secrets.

- Le *code* (ex. HE2027-X8K29) est lisible et peut être imprimé sur le faire-part.
- Le *jeton d'accès* est un secret long, joint au lien ; seul son hachage est stocké.
  Sans le jeton, le code seul ne donne accès à rien de privé.
"""
import hashlib
import hmac
import secrets

# Alphabet sans caractères ambigus (pas de 0/O, 1/I/L, U).
CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTVWXYZ"
CODE_PREFIX = "HE2027"
CODE_LENGTH = 5


def generate_invitation_code() -> str:
    body = "".join(secrets.choice(CODE_ALPHABET) for _ in range(CODE_LENGTH))
    return f"{CODE_PREFIX}-{body}"


def generate_access_token() -> str:
    """Jeton URL-safe de 192 bits."""
    return secrets.token_urlsafe(24)


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def tokens_match(token: str, stored_hash: str) -> bool:
    return hmac.compare_digest(hash_token(token), stored_hash)


def sign_qr_payload(code: str, nonce: str, secret_key: str) -> str:
    """Contenu du QR code : HE27.<code>.<nonce>.<signature>. Vérifiable hors ligne."""
    msg = f"{code}.{nonce}".encode("utf-8")
    sig = hmac.new(secret_key.encode("utf-8"), msg, hashlib.sha256).hexdigest()[:24]
    return f"HE27.{code}.{nonce}.{sig}"


def verify_qr_payload(payload: str, secret_key: str) -> str | None:
    """Renvoie le code d'invitation si la signature est valide, sinon None."""
    parts = payload.split(".")
    if len(parts) != 4 or parts[0] != "HE27":
        return None
    _, code, nonce, sig = parts
    expected = sign_qr_payload(code, nonce, secret_key).split(".")[3]
    return code if hmac.compare_digest(sig, expected) else None
