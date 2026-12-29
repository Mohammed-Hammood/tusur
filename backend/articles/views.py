from django.db import transaction
from django.db.models import Avg, Count, Exists, F, OuterRef, Prefetch, Value
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.response import Response

from core.auth import is_staff
from core.exceptions import ApiError
from core.models import Tag
from core.pagination import page_of, paginated, paginated_schema
from core.response_cache import cached_for_anonymous
from core.serializers import body, out, query
from core.throttles import limit
from core.utils import apply_changes
from core.views import PUBLIC, ApiView
from images.models import Image
from notifications.models import Notification
from notifications.services import notify, refresh_target, unnotify

from .models import Article, ArticleComment, ArticleCommentLike, ArticleRating
from .serializers import (
    ArticleCreateSerializer,
    ArticleFilterSerializer,
    ArticleListSerializer,
    ArticleSerializer,
    ArticleUpdateSerializer,
    CommentCreateSerializer,
    CommentFilterSerializer,
    CommentLikeSerializer,
    CommentReplySerializer,
    CommentSerializer,
    CommentUpdateSerializer,
    MyRatingSerializer,
    RaterSerializer,
    RatersSerializer,
    RatingSerializer,
    can_see_ratings,
)

ORDERING = {
    "newest": ("-created_at",),
    "oldest": ("created_at",),
    "updated": ("-updated_at",),
    "rating": (F("rating").desc(nulls_last=True), "-created_at"),
}


def _articles(request):
    return (
        Article.objects.visible_to(request.user)
        .with_rating()
        .select_related("cover", "author__profile__avatar")
        .prefetch_related("tags")
    )


def _editable_article(request, article_id: int) -> Article:
    """An article the user may change: their own, or any for an admin."""
    article = get_object_or_404(Article.objects.visible_to(request.user), id=article_id)
    if not (is_staff(request) or article.author_id == request.user.id):
        raise ApiError(403, "You can only change your own articles.")
    return article


def _check_cover(cover_id: int | None) -> None:
    if cover_id is not None and not Image.objects.filter(id=cover_id).exists():
        raise ApiError(422, f"cover_id: image {cover_id} does not exist.")


class ArticlesView(ApiView):
    permissions = {"GET": PUBLIC}

    @extend_schema(parameters=[ArticleFilterSerializer], responses=paginated_schema(ArticleListSerializer))
    @cached_for_anonymous("articles")
    def get(self, request):
        """Public articles (their authors also get their drafts; admins get every draft)."""
        filters = query(request, ArticleFilterSerializer)
        articles = _articles(request).search(filters["query"])
        if filters["mine"]:
            if not request.user.is_authenticated:
                raise ApiError(401, "Log in to see your articles.")
            articles = articles.filter(author=request.user)
        if filters.get("author"):
            articles = articles.filter(author__profile__handle__iexact=filters["author"])
        if filters["category"] != "all":
            articles = articles.filter(category=filters["category"])
        if filters["language"] != "all":
            articles = articles.filter(language=filters["language"])
        if filters.get("tag"):
            articles = articles.filter(tags__name__iexact=filters["tag"])
        return paginated(request, articles.order_by(*ORDERING[filters["order"]]), ArticleListSerializer)

    @extend_schema(request=ArticleCreateSerializer, responses={201: ArticleSerializer})
    @transaction.atomic
    def post(self, request):
        """Publishes an article (or saves a draft with `is_public: false`). Any logged in user."""
        data = body(request, ArticleCreateSerializer)
        _check_cover(data.get("cover_id"))
        tags = data.pop("tags")
        article = Article.objects.create(**data, author=request.user)
        article.tags.set(Tag.from_names(tags))
        return Response(
            out(ArticleSerializer, _articles(request).get(pk=article.pk), request), status=status.HTTP_201_CREATED
        )


class ArticleView(ApiView):
    permissions = {"GET": PUBLIC}

    @extend_schema(responses=ArticleSerializer)
    @cached_for_anonymous("articles")
    def get(self, request, article_id: int):
        return Response(out(ArticleSerializer, get_object_or_404(_articles(request), id=article_id), request))

    @extend_schema(request=ArticleUpdateSerializer, responses=ArticleSerializer)
    @transaction.atomic
    def patch(self, request, article_id: int):
        """The author changes their article; admins can change any."""
        article = _editable_article(request, article_id)
        changes = body(request, ArticleUpdateSerializer, partial=True)
        _check_cover(changes.get("cover_id"))
        tags = changes.pop("tags", None)
        apply_changes(article, changes)
        article.save()
        if "title" in changes:
            refresh_target(article)
        if tags is not None:
            article.tags.set(Tag.from_names(tags))
        return Response(out(ArticleSerializer, _articles(request).get(pk=article.pk), request))

    @extend_schema(responses={204: None})
    def delete(self, request, article_id: int):
        _editable_article(request, article_id).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


def _rating_summary(request, article: Article, mine: ArticleRating | None) -> dict:
    if not can_see_ratings(request, article):
        return {"rating": mine.rating if mine else None, "article_rating": None, "article_ratings_count": None}
    stats = article.ratings.aggregate(avg=Avg("rating"), count=Count("id"))
    return {
        "rating": mine.rating if mine else None,
        "article_rating": stats["avg"],
        "article_ratings_count": stats["count"],
    }


class ArticleRatingView(ApiView):
    def _article(self, request, article_id: int) -> Article:
        return get_object_or_404(Article.objects.visible_to(request.user), id=article_id)

    @extend_schema(responses=MyRatingSerializer)
    def get(self, request, article_id: int):
        article = self._article(request, article_id)
        return Response(_rating_summary(request, article, article.ratings.filter(user=request.user).first()))

    @extend_schema(request=RatingSerializer, responses=MyRatingSerializer)
    def put(self, request, article_id: int):
        """Rates the article (1-5). Rating again replaces the previous rating."""
        article = self._article(request, article_id)
        data = body(request, RatingSerializer)
        mine, _ = ArticleRating.objects.update_or_create(article=article, user=request.user, defaults=data)
        notify(request.user, article.author, Notification.Verb.ARTICLE_RATED, article, rating=mine.rating)
        return Response(_rating_summary(request, article, mine))

    @extend_schema(responses=MyRatingSerializer)
    def delete(self, request, article_id: int):
        article = self._article(request, article_id)
        article.ratings.filter(user=request.user).delete()
        unnotify(request.user, article.author, Notification.Verb.ARTICLE_RATED, article)
        return Response(_rating_summary(request, article, None))


class ArticleRatersView(ApiView):
    @extend_schema(responses=RatersSerializer)
    def get(self, request, article_id: int):
        """Who rated the article, newest first, with the average. Only for its author (and the admins)."""
        article = get_object_or_404(Article.objects.visible_to(request.user), id=article_id)
        if not can_see_ratings(request, article):
            raise ApiError(403, "Only the author can see who rated the article.")
        ratings = article.ratings.select_related("user__profile__avatar").order_by("-updated_at", "-id")
        page, count = page_of(request, ratings)
        return Response(
            {
                "items": RaterSerializer(page, many=True, context={"request": request}).data,
                "count": count,
                "average": ratings.aggregate(avg=Avg("rating"))["avg"],
            }
        )


# --- Comments ---

AUTHOR_RELATED = ("author__profile__avatar", "reply_to__profile__avatar")


def _with_likes(comments, user):
    """Each comment with `likes_count` and `liked` (by the logged in user)."""
    comments = comments.annotate(likes_count=Count("likes", distinct=True))
    if user.is_authenticated:
        mine = ArticleCommentLike.objects.filter(comment=OuterRef("pk"), user=user)
        return comments.annotate(liked=Exists(mine))
    return comments.annotate(liked=Value(False))


def _comments(request, article: Article):
    """The top-level comments of the article, each with its replies (oldest first) prefetched."""
    replies = _with_likes(ArticleComment.objects.select_related(*AUTHOR_RELATED), request.user).order_by("created_at")
    return _with_likes(
        ArticleComment.objects.filter(article=article, parent__isnull=True).select_related(*AUTHOR_RELATED),
        request.user,
    ).prefetch_related(Prefetch("replies", queryset=replies, to_attr="prefetched_replies"))


def _comment(request, comment_id: int) -> ArticleComment:
    """A comment of an article the user may see."""
    visible = Article.objects.visible_to(request.user)
    return get_object_or_404(ArticleComment.objects.select_related("article"), id=comment_id, article__in=visible)


def _comment_out(request, comment: ArticleComment) -> dict:
    """A comment as the API sends it after a change (with its likes, and its replies when it is a top-level one)."""
    if comment.parent_id is None:
        return out(CommentSerializer, _comments(request, comment.article).get(pk=comment.pk), request)
    reply = _with_likes(ArticleComment.objects.select_related(*AUTHOR_RELATED), request.user).get(pk=comment.pk)
    return out(CommentReplySerializer, reply, request)


def _notify_comment(actor, article: Article, comment: ArticleComment) -> None:
    """A reply tells the author it answers; the article's author hears about every comment (once)."""
    if comment.reply_to is not None:
        notify(actor, comment.reply_to, Notification.Verb.COMMENT_REPLIED, comment)
    if article.author_id is not None and article.author_id != comment.reply_to_id:
        notify(actor, article.author, Notification.Verb.ARTICLE_COMMENTED, comment)


class ArticleCommentsView(ApiView):
    permissions = {"GET": PUBLIC}
    throttles = {"POST": limit("comment", "10/min", "200/day")}

    @extend_schema(parameters=[CommentFilterSerializer], responses=paginated_schema(CommentSerializer))
    def get(self, request, article_id: int):
        """The comments of the article (`count`: the top-level ones), each with its replies."""
        article = get_object_or_404(Article.objects.visible_to(request.user), id=article_id)
        order = query(request, CommentFilterSerializer)["order"]
        comments = _comments(request, article).order_by("-created_at" if order == "newest" else "created_at")
        return paginated(request, comments, CommentSerializer)

    @extend_schema(request=CommentCreateSerializer, responses={201: CommentReplySerializer})
    def post(self, request, article_id: int):
        """Comments the article, or replies to a comment (`parent_id`). Any logged in user."""
        article = get_object_or_404(Article.objects.visible_to(request.user), id=article_id)
        data = body(request, CommentCreateSerializer)
        parent, reply_to = None, None
        if data.get("parent_id") is not None:
            answered = get_object_or_404(ArticleComment, id=data["parent_id"], article=article)
            # one level of replies: a reply to a reply joins the same thread and names who it answers
            parent = answered.parent or answered
            reply_to = answered.author
        comment = ArticleComment.objects.create(
            article=article, author=request.user, parent=parent, reply_to=reply_to, body=data["body"].strip()
        )
        _notify_comment(request.user, article, comment)
        return Response(_comment_out(request, comment), status=status.HTTP_201_CREATED)


class ArticleCommentView(ApiView):
    @extend_schema(request=CommentUpdateSerializer, responses=CommentReplySerializer)
    def patch(self, request, comment_id: int):
        """The author changes their comment."""
        comment = _comment(request, comment_id)
        if comment.author_id != request.user.id:
            raise ApiError(403, "You can only change your own comments.")
        comment.body = body(request, CommentUpdateSerializer)["body"].strip()
        comment.save(update_fields=["body", "updated_at"])
        refresh_target(comment)
        return Response(_comment_out(request, comment))

    @extend_schema(responses={204: None})
    def delete(self, request, comment_id: int):
        """The author (or an admin) deletes the comment, with its replies."""
        comment = _comment(request, comment_id)
        if not (is_staff(request) or comment.author_id == request.user.id):
            raise ApiError(403, "You can only delete your own comments.")
        comment.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


def _likes(comment: ArticleComment, liked: bool) -> dict:
    return {"liked": liked, "likes_count": comment.likes.count()}


class ArticleCommentLikeView(ApiView):
    @extend_schema(request=None, responses=CommentLikeSerializer)
    def put(self, request, comment_id: int):
        """Likes the comment (once: liking again changes nothing)."""
        comment = _comment(request, comment_id)
        _, created = ArticleCommentLike.objects.get_or_create(comment=comment, user=request.user)
        if created:
            notify(request.user, comment.author, Notification.Verb.COMMENT_LIKED, comment)
        return Response(_likes(comment, True))

    @extend_schema(responses=CommentLikeSerializer)
    def delete(self, request, comment_id: int):
        """Removes the like."""
        comment = _comment(request, comment_id)
        if ArticleCommentLike.objects.filter(comment=comment, user=request.user).delete()[0]:
            unnotify(request.user, comment.author, Notification.Verb.COMMENT_LIKED, comment)
        return Response(_likes(comment, False))
