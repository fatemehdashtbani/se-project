from datetime import datetime, timedelta, UTC
from typing import Any
from jose import jwt, JWTError, ExpiredSignatureError
from argon2 import PasswordHasher
import secrets
import hashlib
from app.core.config import get_settings
from app.core.errors import AppError

settings = get_settings()
ph = PasswordHasher()

def hash_password(password: str) -> str:
    return ph.hash(password)

def get_password_hash(password: str) -> str:
    return ph.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return ph.verify(hashed_password, plain_password)
    except Exception:
        return False

def create_access_token(data: dict[str, Any]) -> str:
    to_encode = data.copy()
    expire = datetime.now(UTC) + timedelta(minutes=settings.access_token_ttl_minutes)
    to_encode.update({"exp": expire, "iat": datetime.now(UTC)})
    return jwt.encode(to_encode, settings.jwt_secret, algorithm=settings.jwt_algorithm)

def decode_access_token(token: str) -> dict[str, Any]:
    try:
        return jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])
    except ExpiredSignatureError:
        raise AppError(code="TOKEN_EXPIRED", message="Token has expired", status_code=401)
    except JWTError:
        raise AppError(code="INVALID_TOKEN", message="Invalid token", status_code=401)

def generate_refresh_token() -> str:
    return secrets.token_urlsafe(32)

def hash_refresh_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()
