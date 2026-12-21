import secrets

from django.conf import settings
from django.db import models
from django.db.models import Q, QuerySet
from django.utils import timezone

from core.models import TimeStampedModel


class Status(models.TextChoices):
    ACTIVE = "active"
    PENDING = "pending"
    COMPLETED = "completed"
    CLOSED = "closed"


class TrackerType(models.TextChoices):
    """What a tracker follows. The keys are the API's; the frontend translates the labels."""

    SUBJECT = "subject"
    GOAL = "goal"
    LANGUAGE = "language"
    SKILL = "skill"
    WORK = "work"
    PROJECT = "project"
    HABIT = "habit"
    COURSE = "course"


class TrackerQuerySet(models.QuerySet):
    def search(self, query: str = "") -> QuerySet:
        q = query.strip()
        return self.filter(Q(title__icontains=q) | Q(description__icontains=q)) if q else self


class Tracker(TimeStampedModel):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="trackers")
    title = models.CharField(max_length=200)
    type = models.CharField(max_length=10, choices=TrackerType.choices, default=TrackerType.GOAL)
    description = models.TextField(blank=True)
    cover = models.ForeignKey("images.Image", null=True, blank=True, on_delete=models.SET_NULL, related_name="+")
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.ACTIVE, db_index=True)
    archived = models.BooleanField(default=False)
    # Counted in the "completed trackers" progress.
    count_in_progress = models.BooleanField(default=True)

    objects = TrackerQuerySet.as_manager()

    class Meta:
        ordering = ["-updated_at"]

    def __str__(self) -> str:
        return self.title


class Task(TimeStampedModel):
    """
    A piece of work on a tracker, with a timer. `duration_ms` is the time already recorded;
    while the timer runs `started_at` is set and the running time is added on stop.
    """

    tracker = models.ForeignKey(Tracker, on_delete=models.CASCADE, related_name="tasks")
    title = models.CharField(max_length=255)
    note = models.TextField(max_length=2000, blank=True)
    color = models.CharField(max_length=30, default="black")
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.ACTIVE)
    archived = models.BooleanField(default=False)
    duration_ms = models.PositiveBigIntegerField(default=0)
    started_at = models.DateTimeField(null=True, blank=True)
    # The task selected on the tracker page (one per tracker).
    is_current = models.BooleanField(default=False)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["tracker", "archived"])]

    def __str__(self) -> str:
        return self.title

    @property
    def is_running(self) -> bool:
        return self.started_at is not None

    @property
    def elapsed_ms(self) -> int:
        """Recorded time plus the running time, if the timer is on."""
        running = 0
        if self.started_at is not None:
            running = max(0, int((timezone.now() - self.started_at).total_seconds() * 1000))
        return self.duration_ms + running


def _share_token() -> str:
    return secrets.token_urlsafe(16)


class TrackerShareLink(models.Model):
    """
    A secret link that shows a tracker and all its tasks (read only) to anyone who has it.
    A tracker can have several links (one per person it is shared with), each with its own
    expiry; the owner can delete any of them at any time, and then it stops working.
    """

    tracker = models.ForeignKey(Tracker, on_delete=models.CASCADE, related_name="share_links")
    # Who the link is for ("For my teacher"); only the owner sees it.
    name = models.CharField(max_length=100, blank=True)
    token = models.CharField(max_length=40, unique=True, default=_share_token)
    # None = never expires.
    expires_at = models.DateTimeField(null=True, blank=True)
    views = models.PositiveIntegerField(default=0)
    last_viewed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Share link of tracker {self.tracker_id}"

    @property
    def is_expired(self) -> bool:
        return self.expires_at is not None and self.expires_at <= timezone.now()
