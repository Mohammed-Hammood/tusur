from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework.response import Response

from core.exceptions import ApiError
from core.pagination import paginated, paginated_schema
from core.serializers import body, out, query
from core.utils import apply_changes
from core.views import ApiView
from images.models import Image

from .models import RESERVED_HANDLES, Profile
from .serializers import (
    HandleSerializer,
    MyProfileSerializer,
    ProfileCardSerializer,
    ProfileFilterSerializer,
    ProfileSerializer,
    ProfileUpdateSerializer,
)

PROFILE_RELATED = ("avatar", "cover", "user")


def _profiles():
    return Profile.objects.select_related(*PROFILE_RELATED)


def my_profile(user) -> Profile:
    return _profiles().get(user=user)


def _profile_by_handle(handle: str) -> Profile:
    return get_object_or_404(_profiles(), handle__iexact=handle, user__is_active=True)


class ProfilesView(ApiView):
    @extend_schema(parameters=[ProfileFilterSerializer], responses=paginated_schema(ProfileCardSerializer))
    def get(self, request):
        """The users (any logged in user may list them)."""
        filters = query(request, ProfileFilterSerializer)
        profiles = Profile.objects.select_related("avatar").filter(user__is_active=True).search(filters["query"])
        profiles = profiles.order_by("-user_id" if filters["order"] == "newest" else "user_id")
        return paginated(request, profiles, ProfileCardSerializer)


class MyProfileView(ApiView):
    @extend_schema(responses=MyProfileSerializer)
    def get(self, request):
        return Response(out(MyProfileSerializer, my_profile(request.user), request))

    @extend_schema(request=ProfileUpdateSerializer, responses=MyProfileSerializer)
    def patch(self, request):
        profile = my_profile(request.user)
        changes = body(request, ProfileUpdateSerializer, partial=True)

        # Pictures: a gallery image, or one the user uploaded.
        for field in ("avatar_id", "cover_id"):
            image_id = changes.get(field)
            if (
                image_id is not None
                and not Image.objects.filter(Q(in_gallery=True) | Q(uploaded_by=request.user), id=image_id).exists()
            ):
                raise ApiError(422, f"{field}: image {image_id} does not exist.")

        apply_changes(profile, changes)
        profile.full_clean(exclude=["user", "handle"])
        profile.save()
        return Response(out(MyProfileSerializer, my_profile(request.user), request))


class MyHandleView(ApiView):
    @extend_schema(request=HandleSerializer, responses=MyProfileSerializer)
    def put(self, request):
        """The handle is the profile's address (/users/<handle>). It can change once every 90 days."""
        profile = my_profile(request.user)
        handle = body(request, HandleSerializer)["handle"].strip()
        if handle.lower() != profile.handle.lower():
            next_change = profile.next_handle_change()
            if next_change is not None:
                raise ApiError(409, f"You can change your profile address again on {next_change:%Y-%m-%d}.")
            if handle.lower() in RESERVED_HANDLES:
                raise ApiError(422, "This profile address is not available.")
            if Profile.objects.filter(handle__iexact=handle).exclude(pk=profile.pk).exists():
                raise ApiError(409, "This profile address is already taken.")
            profile.handle = handle
            profile.full_clean(exclude=["user"])
            profile.handle_changed_at = timezone.now()
            profile.save(update_fields=["handle", "handle_changed_at", "updated_at"])
        return Response(out(MyProfileSerializer, profile, request))


class ProfileView(ApiView):
    @extend_schema(responses=ProfileSerializer)
    def get(self, request, handle: str):
        return Response(out(ProfileSerializer, _profile_by_handle(handle), request))
