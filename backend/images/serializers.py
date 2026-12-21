from django.conf import settings
from rest_framework import serializers

from core.serializers import CategoryField, CategoryFilter, TagSerializer


def absolute_src(image, context) -> str:
    """Uploaded files are served by this server: give the frontend (another origin) a full URL."""
    src = image.src
    if not src or not src.startswith("/"):
        return src
    request = (context or {}).get("request")
    if request is not None:
        return request.build_absolute_uri(src)
    # Built outside a request (e.g. a management command): the public address of the API, when it is known.
    return f"{settings.API_ORIGIN}{src}" if settings.API_ORIGIN else src


class ImageBriefSerializer(serializers.Serializer):
    """An image inside another object (profile picture, article cover, ...)."""

    id = serializers.IntegerField()
    title = serializers.CharField()
    src = serializers.SerializerMethodField()

    def get_src(self, obj) -> str:
        return absolute_src(obj, self.context)


class ImageSerializer(ImageBriefSerializer):
    description = serializers.CharField()
    source = serializers.CharField()
    category = serializers.CharField()
    in_gallery = serializers.BooleanField()
    tags = TagSerializer(many=True)
    owner_id = serializers.IntegerField(source="uploaded_by_id", allow_null=True)
    created_at = serializers.DateTimeField()


class ImageCreateSerializer(serializers.Serializer):
    """An image added by its link (any logged in user). Files are uploaded with `ImageUploadSerializer`."""

    url = serializers.URLField(max_length=1000)
    title = serializers.CharField(max_length=300, default="image")
    description = serializers.CharField(default="", allow_blank=True)
    source = serializers.CharField(max_length=1000, default="", allow_blank=True)
    category = CategoryField(default="other")
    tags = serializers.ListField(child=serializers.CharField(max_length=100), default=list)
    in_gallery = serializers.BooleanField(default=True)


class ImageUpdateSerializer(serializers.Serializer):
    url = serializers.URLField(max_length=1000, help_text="Only for external images (not uploaded files).")
    title = serializers.CharField(max_length=300)
    description = serializers.CharField(allow_blank=True)
    source = serializers.CharField(max_length=1000, allow_blank=True)
    category = CategoryField()
    tags = serializers.ListField(child=serializers.CharField(max_length=100))
    in_gallery = serializers.BooleanField()


class ImageUploadSerializer(serializers.Serializer):
    file = serializers.FileField()
    title = serializers.CharField(max_length=300, default="image")
    description = serializers.CharField(default="", allow_blank=True)
    source = serializers.CharField(max_length=1000, default="", allow_blank=True)
    category = CategoryField(default="other")
    tags = serializers.ListField(child=serializers.CharField(max_length=100), default=list)
    in_gallery = serializers.BooleanField(default=False, help_text="true: published in the gallery.")


class ImageFilterSerializer(serializers.Serializer):
    query = serializers.CharField(default="", allow_blank=True)
    category = CategoryFilter()
    order = serializers.ChoiceField(choices=("newest", "oldest"), default="newest")
