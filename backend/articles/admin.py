from django.contrib import admin

from .models import Article, ArticleComment, ArticleRating


@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "category", "language", "is_public", "author", "created_at")
    list_filter = ("is_public", "language", "category")
    search_fields = ("title", "summary")
    autocomplete_fields = ("tags",)
    raw_id_fields = ("author", "cover")
    readonly_fields = ("slug",)


@admin.register(ArticleRating)
class ArticleRatingAdmin(admin.ModelAdmin):
    list_display = ("article", "user", "rating", "created_at")
    list_filter = ("rating",)
    raw_id_fields = ("article", "user")


@admin.register(ArticleComment)
class ArticleCommentAdmin(admin.ModelAdmin):
    list_display = ("id", "article", "author", "parent", "created_at")
    search_fields = ("body",)
    raw_id_fields = ("article", "author", "parent", "reply_to")
