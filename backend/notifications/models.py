from django.conf import settings
from django.db import models


class Notification(models.Model):
    class Verb(models.TextChoices):
        ARTICLE_COMMENTED = "article_commented", "commented on your article"
        COMMENT_REPLIED = "comment_replied", "replied to your comment"
        COMMENT_LIKED = "comment_liked", "liked your comment"
        ARTICLE_RATED = "article_rated", "rated your article"

    recipient = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="notifications")
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.CASCADE, related_name="+")
    verb = models.CharField(max_length=30, choices=Verb.choices)
    # What the notification is about, e.g. ("articlecomment", 12). `data` keeps what the client needs to show
    # and link it (the article, the comment, a short excerpt, the rating).
    target_type = models.CharField(max_length=30, blank=True)
    target_id = models.BigIntegerField(null=True, blank=True)
    data = models.JSONField(default=dict, blank=True)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["recipient", "is_read", "-created_at"]),
            # Deleting an article / comment deletes its notifications (notifications/apps.py).
            models.Index(fields=["target_type", "target_id"], name="notification_target_idx"),
        ]

    def __str__(self) -> str:
        return f"{self.actor_id} {self.verb} → {self.recipient_id}"
