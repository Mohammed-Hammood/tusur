from django.contrib import admin

from .models import Image


@admin.register(Image)
class ImageAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "category", "in_gallery", "uploaded_by", "created_at")
    list_filter = ("in_gallery", "category")
    search_fields = ("title", "description", "url")
    autocomplete_fields = ("tags",)
    raw_id_fields = ("uploaded_by",)
