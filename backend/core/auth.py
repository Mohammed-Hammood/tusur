"""
Authentication and permissions of the API.

Clients send `Authorization: Token <key>` (the frontend already does) or `Authorization: Bearer <key>`.
A missing, unknown or expired token makes the request anonymous: public endpoints still answer,
the others answer 401.
"""

from rest_framework.authentication import BaseAuthentication, get_authorization_header
from rest_framework.permissions import BasePermission

from accounts.models import AuthToken


class TokenAuthentication(BaseAuthentication):
    def authenticate(self, request):
        header = get_authorization_header(request).decode(errors="ignore")
        scheme, _, raw = header.partition(" ")
        if scheme.lower() not in ("token", "bearer") or not raw.strip():
            return None
        token = AuthToken.objects.authenticate(raw.strip())
        if token is None:
            return None
        return token.user, token

    def authenticate_header(self, request) -> str:
        # makes DRF answer 401 (not 403) to anonymous requests on protected endpoints
        return "Token"


class IsStaff(BasePermission):
    """Admins only: 401 without a token, 403 for users who are not staff."""

    message = "Only admins can do this."

    def has_permission(self, request, view) -> bool:
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)


class IsSuperuser(BasePermission):
    """Superusers only (the whole data of the site): 401 without a token, 403 for everybody else."""

    message = "Only superusers can do this."

    def has_permission(self, request, view) -> bool:
        return bool(request.user and request.user.is_authenticated and request.user.is_superuser)


def is_staff(request) -> bool:
    user = getattr(request, "user", None)
    return bool(user and user.is_authenticated and user.is_staff)
