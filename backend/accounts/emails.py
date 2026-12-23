import logging

from django.conf import settings
from django.core.mail import send_mail

from .models import OneTimeCode, User

logger = logging.getLogger(__name__)

_MESSAGES = {
    OneTimeCode.Purpose.VERIFY_EMAIL: (
        "Your World of Technology verification code",
        "Your verification code is {code}.\n\nIt expires in {minutes} minutes.",
    ),
    OneTimeCode.Purpose.RESET_PASSWORD: (
        "Reset your World of Technology password",
        "Your password reset code is {code}.\n\nIt expires in {minutes} minutes. "
        "If you did not ask to reset your password, you can ignore this email.",
    ),
}


def send_code(user: User, purpose: str) -> None:
    """Issues a new one-time code and emails it. A failing mail server is logged, not raised."""
    code = OneTimeCode.issue(user, purpose)
    subject, body = _MESSAGES[purpose]
    try:
        send_mail(
            subject,
            body.format(code=code, minutes=settings.ONE_TIME_CODE_TTL_MINUTES),
            None,  # DEFAULT_FROM_EMAIL
            [user.email],
        )
    except Exception:
        logger.exception("Could not send the %s email to user %s", purpose, user.pk)
