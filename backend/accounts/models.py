import hashlib
import secrets
from datetime import timedelta

from django.conf import settings
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.utils import timezone
from django.utils.crypto import constant_time_compare


class UserManager(BaseUserManager):
    use_in_migrations = True

    def _create_user(self, email: str, password: str | None, **extra_fields):
        if not email:
            raise ValueError("The email must be set")
        user = self.model(email=self.normalize_email(email).lower(), **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_user(self, email: str, password: str | None = None, **extra_fields):
        extra_fields.setdefault("is_staff", False)
        extra_fields.setdefault("is_superuser", False)
        return self._create_user(email, password, **extra_fields)

    def create_superuser(self, email: str, password: str | None = None, **extra_fields):
        extra_fields["is_staff"] = True
        extra_fields["is_superuser"] = True
        extra_fields.setdefault("is_email_verified", True)
        return self._create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    """Users log in with their email. The public part (name, picture, handle) is in `profiles.Profile`."""

    email = models.EmailField(unique=True)
    is_email_verified = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(default=timezone.now)

    objects = UserManager()

    EMAIL_FIELD = "email"
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS: list[str] = []

    def __str__(self) -> str:
        return self.email

    def clean(self) -> None:
        super().clean()
        self.email = self.__class__.objects.normalize_email(self.email).lower()


def _hash(value: str) -> str:
    return hashlib.sha256(value.encode()).hexdigest()


class AuthTokenManager(models.Manager):
    def issue(self, user: User, user_agent: str = "") -> tuple["AuthToken", str]:
        """A new token for `user`. Returns the row and the raw key (shown once, only its hash is stored)."""
        raw = secrets.token_urlsafe(32)
        token = self.create(
            user=user,
            key_hash=_hash(raw),
            user_agent=user_agent[:255],
            expires_at=timezone.now() + timedelta(days=settings.AUTH_TOKEN_TTL_DAYS),
        )
        return token, raw

    def authenticate(self, raw: str) -> "AuthToken | None":
        token = self.select_related("user").filter(key_hash=_hash(raw)).first()
        if token is None or not token.user.is_active:
            return None
        now = timezone.now()
        if token.expires_at <= now:
            token.delete()
            return None
        # Sliding expiry, written at most once an hour so that reads don't all become writes.
        if now - token.last_used_at > timedelta(hours=1):
            token.last_used_at = now
            token.expires_at = now + timedelta(days=settings.AUTH_TOKEN_TTL_DAYS)
            token.save(update_fields=["last_used_at", "expires_at"])
        return token


class AuthToken(models.Model):
    """An API login (one per device). Sent as `Authorization: Token <key>` (or `Bearer <key>`)."""

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="auth_tokens")
    key_hash = models.CharField(max_length=64, unique=True)
    user_agent = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    last_used_at = models.DateTimeField(default=timezone.now)
    expires_at = models.DateTimeField()

    objects = AuthTokenManager()

    def __str__(self) -> str:
        return f"Token of {self.user} ({self.created_at:%Y-%m-%d})"


class OneTimeCode(models.Model):
    """A 6 digit code sent by email (email verification, password reset). Expires, allows a few attempts, works once."""

    class Purpose(models.TextChoices):
        VERIFY_EMAIL = "verify_email"
        RESET_PASSWORD = "reset_password"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="one_time_codes")
    purpose = models.CharField(max_length=30, choices=Purpose.choices)
    code_hash = models.CharField(max_length=64)
    attempts = models.PositiveSmallIntegerField(default=0)
    expires_at = models.DateTimeField()
    used_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    @classmethod
    def issue(cls, user: User, purpose: str) -> str:
        """Creates a code (the previous unused ones for the same purpose stop working) and returns it."""
        cls.objects.filter(user=user, purpose=purpose, used_at__isnull=True).delete()
        code = f"{secrets.randbelow(1_000_000):06d}"
        cls.objects.create(
            user=user,
            purpose=purpose,
            code_hash=_hash(code),
            expires_at=timezone.now() + timedelta(minutes=settings.ONE_TIME_CODE_TTL_MINUTES),
        )
        return code

    @classmethod
    def consume(cls, user: User, purpose: str, code: str) -> bool:
        """True (and the code is used up) when `code` is the user's current valid code."""
        otc = (
            cls.objects.filter(user=user, purpose=purpose, used_at__isnull=True, expires_at__gt=timezone.now())
            .order_by("-created_at")
            .first()
        )
        if otc is None or otc.attempts >= settings.ONE_TIME_CODE_MAX_ATTEMPTS:
            return False
        if not constant_time_compare(otc.code_hash, _hash(code.strip())):
            otc.attempts += 1
            otc.save(update_fields=["attempts"])
            return False
        otc.used_at = timezone.now()
        otc.save(update_fields=["used_at"])
        return True
