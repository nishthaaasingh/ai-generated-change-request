import hashlib
import hmac

from fastapi import Header, HTTPException
from itsdangerous import URLSafeTimedSerializer, BadSignature, SignatureExpired

from app.config import (
    SECRET_KEY,
    ADMIN_USERNAME,
    ADMIN_PASSWORD_HASH,
    ADMIN_PASSWORD_SALT,
)

# Session tokens are valid for 12 hours; after that the frontend
# has to log in again.
TOKEN_MAX_AGE_SECONDS = 12 * 60 * 60

# A distinct "salt" for the signer itself (not the password salt) —
# itsdangerous best practice so tokens from this feature can't be
# replayed against some other signed-token feature in the future.
_serializer = URLSafeTimedSerializer(SECRET_KEY, salt="acr-auth-session")


def _hash_password(password: str, salt_hex: str) -> str:
    salt = bytes.fromhex(salt_hex)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 100_000)
    return digest.hex()


def verify_credentials(username: str, password: str) -> bool:
    """Check a username/password against the configured admin account.

    Fails closed: if ADMIN_PASSWORD_HASH/SALT aren't configured yet,
    no password will ever match, rather than falling back to some
    default that could be missed during setup.
    """
    if not ADMIN_PASSWORD_HASH or not ADMIN_PASSWORD_SALT:
        return False

    # hmac.compare_digest instead of == to avoid leaking timing
    # information about how much of the username/hash matched.
    if not hmac.compare_digest(username, ADMIN_USERNAME):
        return False

    computed_hash = _hash_password(password, ADMIN_PASSWORD_SALT)
    return hmac.compare_digest(computed_hash, ADMIN_PASSWORD_HASH)


def create_token(username: str) -> str:
    return _serializer.dumps({"sub": username})


def verify_token(token: str) -> str:
    """Returns the username if the token is valid and unexpired.

    Raises ValueError otherwise (bad signature or expired).
    """
    try:
        data = _serializer.loads(token, max_age=TOKEN_MAX_AGE_SECONDS)
    except (BadSignature, SignatureExpired):
        raise ValueError("Invalid or expired session token")

    return data["sub"]


def get_current_user(authorization: str = Header(default=None)) -> str:
    """FastAPI dependency — protects a route behind a valid session token.

    Usage: def my_route(user: str = Depends(get_current_user)): ...
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated.")

    token = authorization.split(" ", 1)[1].strip()

    try:
        return verify_token(token)
    except ValueError:
        raise HTTPException(
            status_code=401,
            detail="Session expired or invalid. Please log in again.",
        )