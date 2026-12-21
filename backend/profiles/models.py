from datetime import timedelta

from django.conf import settings
from django.core.validators import RegexValidator
from django.db import models
from django.db.models import Q, QuerySet
from django.utils import timezone

from core.models import TimeStampedModel

HANDLE_CHANGE_INTERVAL = timedelta(days=90)

RESERVED_HANDLES = {
    "admin",
    "administrator",
    "api",
    "support",
    "help",
    "root",
    "system",
    "null",
    "none",
    "undefined",
    "me",
    "settings",
    "login",
    "logout",
    "register",
    "email",
    "facebook",
    "google",
    "worldoftechnology",
    "world.of.technology",
    "world-of-technology",
    "world_of_technology",
    "worldoftechnology.team",
    "worldoftechnology.support",
    "worldoftechnology.net",
    "worldoftechnology.com",
    "worldoftechnology.ai",
}

handle_validator = RegexValidator(
    r"^[A-Za-z0-9._-]{3,30}\Z",
    "3 to 30 characters: English letters, digits, '.', '_' and '-'.",
)


class ProfileQuerySet(models.QuerySet):
    def search(self, query: str = "") -> QuerySet:
        q = query.strip()
        if not q:
            return self
        return self.filter(
            Q(handle__icontains=q) | Q(first_name__icontains=q) | Q(last_name__icontains=q) | Q(bio__icontains=q)
        )


def default_settings() -> dict:
    return {"background_image_position_y": 0}


class Profile(TimeStampedModel):
    """The public side of a user. Created automatically with the user; its id is the user's id."""

    class Gender(models.TextChoices):
        MALE = "male"
        FEMALE = "female"

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, primary_key=True, related_name="profile"
    )
    handle = models.CharField(max_length=30, unique=True, validators=[handle_validator])
    handle_changed_at = models.DateTimeField(null=True, blank=True)
    first_name = models.CharField(max_length=150, blank=True)
    last_name = models.CharField(max_length=150, blank=True)
    patronymic = models.CharField(max_length=150, blank=True)
    gender = models.CharField(max_length=10, choices=Gender.choices, blank=True)
    birthday = models.DateField(null=True, blank=True)
    bio = models.TextField(max_length=1000, blank=True)
    avatar = models.ForeignKey("images.Image", null=True, blank=True, on_delete=models.SET_NULL, related_name="+")
    cover = models.ForeignKey("images.Image", null=True, blank=True, on_delete=models.SET_NULL, related_name="+")
    settings = models.JSONField(default=default_settings, blank=True)
    edit_mode = models.BooleanField(default=True)

    objects = ProfileQuerySet.as_manager()

    def __str__(self) -> str:
        return self.handle

    @property
    def full_name(self) -> str:
        return " ".join(part for part in (self.first_name, self.last_name) if part) or self.handle

    def next_handle_change(self):
        """When the handle can be changed again (None: now)."""
        if self.handle_changed_at is None:
            return None
        next_change = self.handle_changed_at + HANDLE_CHANGE_INTERVAL
        return next_change if next_change > timezone.now() else None
