
from cryptography.fernet import Fernet, InvalidToken

from app.core.config import settings


def get_stream_cipher() -> Fernet:
    key = settings.STREAM_ENCRYPTION_KEY

    if not key:
        raise RuntimeError(
            "STREAM_ENCRYPTION_KEY is not configured."
        )

    try:
        return Fernet(key.encode("utf-8"))
    except (ValueError, TypeError) as exc:
        raise RuntimeError(
            "STREAM_ENCRYPTION_KEY is invalid."
        ) from exc


def encrypt_stream_url(stream_url: str) -> str:
    cipher = get_stream_cipher()

    encrypted = cipher.encrypt(
        stream_url.encode("utf-8")
    )

    return encrypted.decode("utf-8")


def decrypt_stream_url(encrypted_url: str) -> str:
    cipher = get_stream_cipher()

    try:
        decrypted = cipher.decrypt(
            encrypted_url.encode("utf-8")
        )
    except InvalidToken as exc:
        raise RuntimeError(
            "Unable to decrypt stream configuration."
        ) from exc

    return decrypted.decode("utf-8")
