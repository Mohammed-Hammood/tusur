from django.contrib import admin

from .models import Task, Tracker, TrackerShareLink


@admin.register(Tracker)
class TrackerAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "type", "owner", "status", "archived", "updated_at")
    list_filter = ("type", "status", "archived")
    search_fields = ("title", "owner__email")
    raw_id_fields = ("owner", "cover")


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "tracker", "status", "duration_ms", "started_at", "archived")
    list_filter = ("status", "archived")
    search_fields = ("title", "tracker__title")
    raw_id_fields = ("tracker",)


@admin.register(TrackerShareLink)
class TrackerShareLinkAdmin(admin.ModelAdmin):
    list_display = ("tracker", "name", "expires_at", "views", "last_viewed_at", "created_at")
    raw_id_fields = ("tracker",)
