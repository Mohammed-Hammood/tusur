from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models import Avg, Count, Q, QuerySet
from django.utils.text import slugify

from core.choices import Language
from core.models import Tag, TimeStampedModel
from core.text import render_markdown

from .choices import ARTICLE_CATEGORY_CHOICES


class ArticleQuerySet(models.QuerySet):
    def visible_to(self, user) -> QuerySet:
        """Drafts (`is_public=False`) are only for their author and the admins."""
        if user.is_authenticated and user.is_staff:
            return self
        if user.is_authenticated:
            return self.filter(Q(is_public=True) | Q(author=user))
        return self.filter(is_public=True)

    def search(self, query: str = "") -> QuerySet:
        q = query.strip()
        if not q:
            return self
        # A subquery instead of a join + distinct(), so the rating aggregates are not affected.
        matching = Article.objects.filter(
            Q(title__icontains=q) | Q(summary__icontains=q) | Q(content__icontains=q) | Q(tags__name__icontains=q)
        ).values("id")
        return self.filter(id__in=matching)

    def with_rating(self) -> QuerySet:
        return self.annotate(rating=Avg("ratings__rating"), ratings_count=Count("ratings", distinct=True))


class Article(TimeStampedModel):
    title = models.CharField(max_length=300)
    slug = models.SlugField(max_length=300, allow_unicode=True, blank=True)
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="articles"
    )
    category = models.CharField(max_length=40, choices=ARTICLE_CATEGORY_CHOICES, db_index=True)
    language = models.CharField(max_length=5, choices=Language.choices, default=Language.ENGLISH, db_index=True)
    summary = models.TextField(max_length=5000)
    content = models.TextField(max_length=100_000, help_text="Markdown.")
    content_html = models.TextField(editable=False, blank=True)
    cover = models.ForeignKey("images.Image", null=True, blank=True, on_delete=models.SET_NULL, related_name="+")
    tags = models.ManyToManyField(Tag, blank=True, related_name="articles")
    is_public = models.BooleanField(default=False, db_index=True)

    objects = ArticleQuerySet.as_manager()

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.title

    def notification_data(self) -> dict:
        """What a notification about this article shows and links to (notifications app)."""
        return {"article_id": self.pk, "article_slug": self.slug, "excerpt": self.title[:120]}

    def save(self, *args, **kwargs) -> None:
        self.slug = slugify(self.title, allow_unicode=True)[:300] or "article"
        self.content_html = render_markdown(self.content)
        if kwargs.get("update_fields") is not None:
            kwargs["update_fields"] = {*kwargs["update_fields"], "slug", "content_html"}
        super().save(*args, **kwargs)


class ArticleRating(TimeStampedModel):
    """A reader's rating (1-5) of an article. One per user and article (comments are `ArticleComment`)."""

    article = models.ForeignKey(Article, on_delete=models.CASCADE, related_name="ratings")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="article_ratings")
    rating = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["article", "user"], name="unique_article_rating"),
            models.CheckConstraint(condition=Q(rating__gte=1, rating__lte=5), name="article_rating_1_to_5"),
        ]


class ArticleComment(TimeStampedModel):
    """
    A comment on an article, or a reply to one (`parent`). Replies are one level deep: a reply to a reply is
    attached to the same top-level comment, and `reply_to` keeps who it answers ("@name").
    """

    article = models.ForeignKey(Article, on_delete=models.CASCADE, related_name="comments")
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="article_comments")
    parent = models.ForeignKey("self", null=True, blank=True, on_delete=models.CASCADE, related_name="replies")
    reply_to = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="+"
    )
    body = models.TextField(max_length=2000)

    class Meta:
        ordering = ["created_at"]
        indexes = [models.Index(fields=["article", "parent", "created_at"])]

    def __str__(self) -> str:
        return f"Comment {self.pk} on article {self.article_id}"

    def notification_data(self) -> dict:
        """What a notification about this comment shows and links to (notifications app)."""
        excerpt = " ".join(self.body.split())
        return {
            "article_id": self.article_id,
            "article_slug": self.article.slug,
            "comment_id": self.pk,
            "excerpt": excerpt if len(excerpt) <= 120 else f"{excerpt[:119]}…",
        }


class ArticleCommentLike(models.Model):
    """A like of a comment. One per user and comment."""

    comment = models.ForeignKey(ArticleComment, on_delete=models.CASCADE, related_name="likes")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="+")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["comment", "user"], name="unique_article_comment_like")]
