from django.conf import settings
from django.db import models
from django.db.models import Q, QuerySet

from core.choices import CATEGORY_CHOICES
from core.models import Tag, TimeStampedModel


class ImageQuerySet(models.QuerySet):
    def search(self, query: str = "") -> QuerySet:
        q = query.strip()
        if not q:
            return self
        return self.filter(
            Q(title__icontains=q) | Q(description__icontains=q) | Q(tags__name__icontains=q) | Q(source__icontains=q)
        ).distinct()


class Image(TimeStampedModel):
    """
    An image used by the site: either an uploaded `file` or an external `url` (CDN).
    Images in the gallery (`in_gallery`) are chosen by admins; the ones users upload for their profile
    stay out of it.
    """

    title = models.CharField(max_length=300, default="image")
    description = models.TextField(blank=True)
    url = models.URLField(max_length=1000, blank=True)
    file = models.ImageField(upload_to="images/%Y/%m/", blank=True)
    source = models.CharField(max_length=1000, blank=True, help_text="Where the image comes from (credits).")
    category = models.CharField(max_length=40, choices=CATEGORY_CHOICES, default="other", db_index=True)
    tags = models.ManyToManyField(Tag, blank=True, related_name="images")
    in_gallery = models.BooleanField(default=False, db_index=True)
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="images"
    )

    objects = ImageQuerySet.as_manager()

    class Meta:
        ordering = ["-id"]
        constraints = [
            models.CheckConstraint(condition=~Q(url="") | ~Q(file=""), name="image_has_url_or_file"),
        ]

    def __str__(self) -> str:
        return f"{self.pk} - {self.title}"

    @property
    def src(self) -> str:
        return self.file.url if self.file else self.url
