from django.conf import settings
from django.core.files.uploadedfile import UploadedFile
from PIL import Image as PILImage
from PIL import UnidentifiedImageError

from core.exceptions import ApiError

ALLOWED_FORMATS = {"JPEG", "PNG", "GIF", "WEBP"}


def validate_image_upload(file: UploadedFile) -> None:
    """Refuses files that are too big or are not really images (whatever their name says)."""
    max_bytes = settings.MAX_IMAGE_UPLOAD_MB * 1024 * 1024
    if file.size and file.size > max_bytes:
        raise ApiError(413, f"The image must be smaller than {settings.MAX_IMAGE_UPLOAD_MB} MB.")
    try:
        with PILImage.open(file) as img:
            img_format = img.format
            img.verify()
    except (UnidentifiedImageError, OSError, SyntaxError) as exc:
        raise ApiError(422, "The file is not a valid image.") from exc
    finally:
        file.seek(0)
    if img_format not in ALLOWED_FORMATS:
        raise ApiError(422, "Only JPEG, PNG, GIF and WebP images are accepted.")
