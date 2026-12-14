
import ipaddress
from datetime import datetime
from urllib.parse import urlsplit

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_admin
from app.core.config import settings
from app.core.stream_encryption import (
    encrypt_stream_url,
    decrypt_stream_url,
)
from app.db.database import get_db
from app.models.camera import Camera
from app.models.stream_config import StreamConfig
from app.models.user import User
from app.schemas.stream_config import (
    StreamConfigCreate,
    StreamConfigUpdate,
    StreamConfigResponse,
)


router = APIRouter(
    prefix="/sightline/streams",
    tags=["Sightline Streams"],
)


# ---------------------------------------------------------
# HOST VALIDATION
# ---------------------------------------------------------

def normalize_host(host: str) -> str:
    """Normalize an IP address or DNS hostname."""

    host = host.strip().rstrip(".").lower()

    try:
        return str(ipaddress.ip_address(host))
    except ValueError:
        pass

    try:
        return host.encode("idna").decode("ascii")
    except UnicodeError as exc:
        raise HTTPException(
            status_code=400,
            detail="Invalid stream hostname.",
        ) from exc


def get_allowed_hosts() -> set[str]:
    """Read explicitly trusted CCTV/NVR hostnames from settings."""

    configured_hosts = settings.SIGHTLINE_ALLOWED_STREAM_HOSTS or ""

    hosts = set()

    for item in configured_hosts.split(","):
        item = item.strip()

        if item:
            hosts.add(normalize_host(item))

    return hosts


# ---------------------------------------------------------
# STREAM URL VALIDATION
# ---------------------------------------------------------

def validate_stream_url(
    stream_type: str,
    stream_url: str,
) -> str:
    """
    Validate an authorised stream URL.

    RTSP supports rtsp/rtsps.
    HLS supports HTTPS only.

    The hostname must be explicitly allowlisted.
    This function does not connect to the camera.
    """

    if not isinstance(stream_url, str):
        raise HTTPException(
            status_code=400,
            detail="Invalid stream URL.",
        )

    stream_url = stream_url.strip()

    if not stream_url or len(stream_url) > 2048:
        raise HTTPException(
            status_code=400,
            detail="Stream URL must contain 1 to 2048 characters.",
        )

    if any(ord(character) < 32 or ord(character) == 127
           for character in stream_url):
        raise HTTPException(
            status_code=400,
            detail="Stream URL contains invalid characters.",
        )

    allowed_schemes = {
        "rtsp": {"rtsp", "rtsps"},
        "hls": {"https"},
    }

    if stream_type not in allowed_schemes:
        raise HTTPException(
            status_code=400,
            detail="Unsupported stream type.",
        )

    try:
        parsed = urlsplit(stream_url)

        # Accessing port also checks malformed port values.
        port = parsed.port

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail="Malformed stream URL.",
        ) from exc

    if parsed.scheme.lower() not in allowed_schemes[stream_type]:
        raise HTTPException(
            status_code=400,
            detail="Stream protocol does not match the selected stream type.",
        )

    if not parsed.hostname:
        raise HTTPException(
            status_code=400,
            detail="Stream hostname is required.",
        )

    # Never accept embedded username/password credentials.
    if parsed.username is not None or parsed.password is not None:
        raise HTTPException(
            status_code=400,
            detail="Credentials must not be embedded in the stream URL.",
        )

    if parsed.fragment:
        raise HTTPException(
            status_code=400,
            detail="Stream URL fragments are not permitted.",
        )

    host = normalize_host(parsed.hostname)

    try:
        ip = ipaddress.ip_address(host)

        if (
            ip.is_loopback
            or ip.is_unspecified
            or ip.is_multicast
            or ip.is_reserved
        ):
            raise HTTPException(
                status_code=403,
                detail="This stream destination is not permitted.",
            )

    except ValueError:
        if host == "localhost" or host.endswith(".localhost"):
            raise HTTPException(
                status_code=403,
                detail="Localhost stream destinations are not permitted.",
            )

    allowed_hosts = get_allowed_hosts()

    if not allowed_hosts:
        raise HTTPException(
            status_code=403,
            detail="No authorised CCTV stream hosts are configured.",
        )

    if host not in allowed_hosts:
        raise HTTPException(
            status_code=403,
            detail="Stream hostname is not in the authorised host list.",
        )

    return stream_url


# ---------------------------------------------------------
# CAMERA PERMISSION VALIDATION
# ---------------------------------------------------------

def get_approved_camera(
    camera_id: int,
    db: Session,
) -> Camera:
    """Return an active camera with approved permissions."""

    camera = (
        db.query(Camera)
        .filter(Camera.id == camera_id)
        .first()
    )

    if not camera or not camera.is_active:
        raise HTTPException(
            status_code=404,
            detail="Active camera not found.",
        )

    if camera.permission_status != "approved":
        raise HTTPException(
            status_code=403,
            detail="Camera owner permission has not been approved.",
        )

    return camera


# ---------------------------------------------------------
# CREATE STREAM CONFIGURATION
# ---------------------------------------------------------

@router.post(
    "/{camera_id}",
    response_model=StreamConfigResponse,
)
def create_stream_config(
    camera_id: int,
    data: StreamConfigCreate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Save an encrypted configuration for an approved camera."""

    get_approved_camera(camera_id, db)

    existing = (
        db.query(StreamConfig)
        .filter(StreamConfig.camera_id == camera_id)
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=409,
            detail="A stream configuration already exists for this camera.",
        )

    validated_url = validate_stream_url(
        data.stream_type,
        data.stream_url,
    )

    config = StreamConfig(
        camera_id=camera_id,
        stream_type=data.stream_type,
        encrypted_url=encrypt_stream_url(validated_url),
        is_enabled=False,
        created_by=current_admin.id,
    )

    try:
        db.add(config)
        db.commit()
        db.refresh(config)

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to save stream configuration.",
        )

    return config


# ---------------------------------------------------------
# GET STREAM CONFIGURATION
# ---------------------------------------------------------

@router.get(
    "/{camera_id}",
    response_model=StreamConfigResponse,
)
def get_stream_config(
    camera_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """
    Return safe configuration metadata only.

    Never return encrypted or decrypted stream URLs.
    """

    config = (
        db.query(StreamConfig)
        .filter(StreamConfig.camera_id == camera_id)
        .first()
    )

    if not config:
        raise HTTPException(
            status_code=404,
            detail="Stream configuration not found.",
        )

    return config


# ---------------------------------------------------------
# UPDATE STREAM CONFIGURATION
# ---------------------------------------------------------

@router.patch(
    "/{camera_id}",
    response_model=StreamConfigResponse,
)
def update_stream_config(
    camera_id: int,
    data: StreamConfigUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Update an existing configuration without enabling unverified playback."""

    config = (
        db.query(StreamConfig)
        .filter(StreamConfig.camera_id == camera_id)
        .first()
    )

    if not config:
        raise HTTPException(
            status_code=404,
            detail="Stream configuration not found.",
        )

    get_approved_camera(camera_id, db)

    changes = data.model_dump(exclude_unset=True)

    # SECURITY: No stream can be enabled until genuine connection
    # verification and an authorised streaming gateway are implemented.
    if changes.get("is_enabled") is True:
        raise HTTPException(
            status_code=409,
            detail=(
                "Stream activation is unavailable. "
                "A verified authorised streaming integration "
                "is required before enabling playback."
            ),
        )

    new_type = changes.get("stream_type") or config.stream_type

    type_changed = new_type != config.stream_type
    url_changed = changes.get("stream_url") is not None

    if type_changed or url_changed:

        if url_changed:
            stream_url = changes["stream_url"]
        else:
            stream_url = decrypt_stream_url(config.encrypted_url)

        validated_url = validate_stream_url(
            new_type,
            stream_url,
        )

        config.encrypted_url = encrypt_stream_url(validated_url)
        config.stream_type = new_type

        # Any source change requires fresh verification.
        config.is_enabled = False

    if "is_enabled" in changes:
        config.is_enabled = changes["is_enabled"]

    config.updated_at = datetime.utcnow()

    try:
        db.commit()
        db.refresh(config)

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to update stream configuration.",
        )

    return config


# ---------------------------------------------------------
# DELETE STREAM CONFIGURATION
# ---------------------------------------------------------

@router.delete("/{camera_id}")
def delete_stream_config(
    camera_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Delete a camera's stream configuration."""

    config = (
        db.query(StreamConfig)
        .filter(StreamConfig.camera_id == camera_id)
        .first()
    )

    if not config:
        raise HTTPException(
            status_code=404,
            detail="Stream configuration not found.",
        )

    try:
        db.delete(config)
        db.commit()

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to delete stream configuration.",
        )

    return {
        "message": "Stream configuration deleted.",
        "camera_id": camera_id,
    }
