from django.contrib import admin

from .models import Profile


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "handle", "first_name", "last_name", "created_at")
    search_fields = ("handle", "first_name", "last_name", "user__email")
    raw_id_fields = ("user", "avatar", "cover")
