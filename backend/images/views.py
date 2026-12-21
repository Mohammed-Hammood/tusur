from django.db import transaction
from django.db.models import Q
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.response import Response

from core.auth import is_staff
from core.exceptions import ApiError
from core.models import Tag
from core.pagination import paginated, paginated_schema
from core.response_cache import cached_for_anonymous
from core.serializers import body, out, query
from core.utils import apply_changes
from core.views import PUBLIC, ApiView

from .models import Image
from .serializers import (
    ImageCreateSerializer,
    ImageFilterSerializer,
    ImageSerializer,
    ImageUpdateSerializer,
    ImageUploadSerializer,
)
from .services import validate_image_upload


def _visible_images(request):
    """The gallery, plus the user's own images (admins see every image)."""
    images = Image.objects.prefetch_related("tags")
    if is_staff(request):
        return images
    if request.user.is_authenticated:
        return images.filter(Q(in_gallery=True) | Q(uploaded_by=request.user))
    return images.filter(in_gallery=True)


def _editable_image(request, image_id: int) -> Image:
    image = get_object_or_404(Image, id=image_id)
    if not (is_staff(request) or image.uploaded_by_id == request.user.id):
        raise ApiError(403, "You can only change your own images.")
    return image


class ImagesView(ApiView):
    permissions = {"GET": PUBLIC}

    @extend_schema(parameters=[ImageFilterSerializer], responses=paginated_schema(ImageSerializer))
    @cached_for_anonymous("images")
    def get(self, request):
        """
        The gallery. Users also see their own images that are not in it; admins see every image.
        """
        filters = query(request, ImageFilterSerializer)
        images = _visible_images(request).search(filters["query"])
        if filters["category"] != "all":
            images = images.filter(category=filters["category"])
        return paginated(request, images.order_by("-id" if filters["order"] == "newest" else "id"), ImageSerializer)

    @extend_schema(request=ImageCreateSerializer, responses={201: ImageSerializer})
    @transaction.atomic
    def post(self, request):
        """Adds an image by its link (any logged in user)."""
        data = body(request, ImageCreateSerializer)
        tags = data.pop("tags")
        image = Image.objects.create(**data, uploaded_by=request.user)
        image.tags.set(Tag.from_names(tags))
        return Response(out(ImageSerializer, image, request), status=status.HTTP_201_CREATED)


class ImageUploadView(ApiView):
    @extend_schema(request={"multipart/form-data": ImageUploadSerializer}, responses={201: ImageSerializer})
    def post(self, request):
        """
        Uploads an image file. Any logged in user: a profile picture or a cover (`in_gallery` false, the default),
        or a photo published in the gallery (`in_gallery` true).
        """
        data = body(request, ImageUploadSerializer)
        validate_image_upload(data["file"])
        tags = data.pop("tags")
        image = Image.objects.create(**data, uploaded_by=request.user)
        image.tags.set(Tag.from_names(tags))
        return Response(out(ImageSerializer, image, request), status=status.HTTP_201_CREATED)


class ImageView(ApiView):
    permissions = {"GET": PUBLIC}

    @extend_schema(responses=ImageSerializer)
    @cached_for_anonymous("images")
    def get(self, request, image_id: int):
        return Response(out(ImageSerializer, get_object_or_404(_visible_images(request), id=image_id), request))

    @extend_schema(request=ImageUpdateSerializer, responses=ImageSerializer)
    @transaction.atomic
    def patch(self, request, image_id: int):
        image = _editable_image(request, image_id)
        changes = body(request, ImageUpdateSerializer, partial=True)
        if "url" in changes and image.file:
            raise ApiError(422, "url: only the link of an external image can be changed.")
        tags = changes.pop("tags", None)
        apply_changes(image, changes)
        image.save()
        if tags is not None:
            image.tags.set(Tag.from_names(tags))
        return Response(out(ImageSerializer, image, request))

    @extend_schema(responses={204: None})
    def delete(self, request, image_id: int):
        image = _editable_image(request, image_id)
        image.file.delete(save=False)
        image.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
