from rest_framework import serializers

from core.auth import is_staff
from core.serializers import LanguageField, LanguageFilter, TagSerializer
from images.serializers import ImageBriefSerializer
from profiles.serializers import AuthorSerializer

from .choices import ARTICLE_CATEGORY_FILTER_VALUES, ARTICLE_CATEGORY_VALUES


def can_see_ratings(request, article) -> bool:
    """The average rating and the number of ratings are only for the author of the article (and the admins)."""
    return is_staff(request) or (request.user.is_authenticated and article.author_id == request.user.id)


class ArticleListSerializer(serializers.Serializer):
    # `rating` and `ratings_count` are null for everybody who may not see them (can_see_ratings)
    id = serializers.IntegerField()
    title = serializers.CharField()
    slug = serializers.CharField()
    summary = serializers.CharField()
    category = serializers.CharField()
    language = serializers.CharField()
    cover = ImageBriefSerializer(allow_null=True)
    tags = TagSerializer(many=True)
    is_public = serializers.BooleanField()
    author_id = serializers.IntegerField(allow_null=True)
    rating = serializers.FloatField(allow_null=True, default=None)
    ratings_count = serializers.IntegerField(allow_null=True, default=0)
    created_at = serializers.DateTimeField()
    updated_at = serializers.DateTimeField()

    def to_representation(self, instance) -> dict:
        data = super().to_representation(instance)
        if not can_see_ratings(self.context["request"], instance):
            data["rating"] = data["ratings_count"] = None
        return data


class ArticleSerializer(ArticleListSerializer):
    author = AuthorSerializer(allow_null=True)
    content = serializers.CharField()
    content_html = serializers.CharField()


class ArticleCreateSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=300)
    summary = serializers.CharField(max_length=5000)
    content = serializers.CharField(max_length=100_000, help_text="Markdown.")
    category = serializers.ChoiceField(choices=ARTICLE_CATEGORY_VALUES)
    language = LanguageField(default="en")
    cover_id = serializers.IntegerField(required=False, allow_null=True)
    tags = serializers.ListField(child=serializers.CharField(max_length=100), default=list)
    is_public = serializers.BooleanField(default=False)


class ArticleUpdateSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=300)
    summary = serializers.CharField(max_length=5000)
    content = serializers.CharField(max_length=100_000)
    category = serializers.ChoiceField(choices=ARTICLE_CATEGORY_VALUES)
    language = LanguageField()
    cover_id = serializers.IntegerField(allow_null=True)
    tags = serializers.ListField(child=serializers.CharField(max_length=100))
    is_public = serializers.BooleanField()


class ArticleFilterSerializer(serializers.Serializer):
    query = serializers.CharField(default="", allow_blank=True)
    category = serializers.ChoiceField(choices=ARTICLE_CATEGORY_FILTER_VALUES, default="all")
    language = LanguageFilter()
    tag = serializers.CharField(required=False, allow_blank=True)
    order = serializers.ChoiceField(choices=("newest", "oldest", "updated", "rating"), default="newest")
    mine = serializers.BooleanField(default=False, help_text="Only the articles of the logged in user (drafts too).")
    author = serializers.CharField(
        required=False, allow_blank=True, help_text="Only the articles of this user (a profile handle)."
    )


class RatingSerializer(serializers.Serializer):
    rating = serializers.IntegerField(min_value=1, max_value=5)


class MyRatingSerializer(serializers.Serializer):
    rating = serializers.IntegerField(allow_null=True)
    # null for everybody but the author of the article and the admins
    article_rating = serializers.FloatField(allow_null=True)
    article_ratings_count = serializers.IntegerField(allow_null=True)


class RaterSerializer(serializers.Serializer):
    """Who rated the article, how, and when (the last change of the rating)."""

    user = AuthorSerializer()
    rating = serializers.IntegerField()
    rated_at = serializers.DateTimeField(source="updated_at")


class RatersSerializer(serializers.Serializer):
    items = RaterSerializer(many=True)
    count = serializers.IntegerField()
    average = serializers.FloatField(allow_null=True)


class CommentReplySerializer(serializers.Serializer):
    """A comment or a reply. `likes_count` / `liked` come from annotations (see views._comments)."""

    id = serializers.IntegerField()
    parent_id = serializers.IntegerField(allow_null=True)
    author = AuthorSerializer()
    reply_to = AuthorSerializer(allow_null=True, help_text="Who a reply answers (null for a comment).")
    body = serializers.CharField()
    likes_count = serializers.IntegerField(default=0)
    liked = serializers.BooleanField(default=False, help_text="Liked by the logged in user.")
    created_at = serializers.DateTimeField()
    updated_at = serializers.DateTimeField()


class CommentSerializer(CommentReplySerializer):
    """A top-level comment with all its replies (oldest first)."""

    replies = serializers.SerializerMethodField()

    def get_replies(self, obj) -> list[dict]:
        return CommentReplySerializer(obj.prefetched_replies, many=True, context=self.context).data


class CommentCreateSerializer(serializers.Serializer):
    body = serializers.CharField(max_length=2000)
    parent_id = serializers.IntegerField(
        required=False, allow_null=True, help_text="Reply to this comment (a reply to a reply joins the same thread)."
    )


class CommentUpdateSerializer(serializers.Serializer):
    body = serializers.CharField(max_length=2000)


class CommentFilterSerializer(serializers.Serializer):
    order = serializers.ChoiceField(choices=("newest", "oldest"), default="newest")


class CommentLikeSerializer(serializers.Serializer):
    liked = serializers.BooleanField()
    likes_count = serializers.IntegerField()
