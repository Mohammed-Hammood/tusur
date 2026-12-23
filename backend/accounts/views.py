from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.db import transaction
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.response import Response

from core.exceptions import ApiError
from core.serializers import body, out
from core.throttles import limit
from core.views import PUBLIC, ApiView
from profiles.models import Profile
from profiles.serializers import MyProfileSerializer
from profiles.views import my_profile

from .emails import send_code
from .models import AuthToken, OneTimeCode, User
from .serializers import (
    AuthSerializer,
    CodeSerializer,
    EmailChangeSerializer,
    LoginSerializer,
    PasswordChangeSerializer,
    PasswordResetConfirmSerializer,
    PasswordResetRequestSerializer,
    PasswordSerializer,
    RegisterSerializer,
)

# Guessing passwords / codes or spamming emails gets slow quickly.
AUTH_LIMIT = limit("auth", "10/min", "100/day")


def _no_content() -> Response:
    return Response(status=status.HTTP_204_NO_CONTENT)


def _login(request, user: User) -> dict:
    _, raw = AuthToken.objects.issue(user, user_agent=request.headers.get("User-Agent", ""))
    return {"token": raw, "profile": out(MyProfileSerializer, my_profile(user), request)}


class RegisterView(ApiView):
    permissions = {"POST": PUBLIC}
    throttles = {"POST": AUTH_LIMIT}

    @extend_schema(request=RegisterSerializer, responses={201: AuthSerializer})
    def post(self, request):
        data = body(request, RegisterSerializer)
        email = data["email"].lower()
        if User.objects.filter(email__iexact=email).exists():
            raise ApiError(409, "An account with this email already exists.")
        validate_password(data["password"], User(email=email))
        with transaction.atomic():
            user = User.objects.create_user(email=email, password=data["password"])
            Profile.objects.filter(user=user).update(
                first_name=data["first_name"].strip(), last_name=data["last_name"].strip()
            )
        send_code(user, OneTimeCode.Purpose.VERIFY_EMAIL)
        return Response(_login(request, user), status=status.HTTP_201_CREATED)


class LoginView(ApiView):
    permissions = {"POST": PUBLIC}
    throttles = {"POST": AUTH_LIMIT}

    @extend_schema(request=LoginSerializer, responses=AuthSerializer)
    def post(self, request):
        data = body(request, LoginSerializer)
        user = authenticate(request, email=data["email"].lower(), password=data["password"])
        if user is None:
            raise ApiError(401, "Email or password is not correct.")
        return Response(_login(request, user))


class LogoutView(ApiView):
    @extend_schema(request=None, responses={204: None})
    def post(self, request):
        """Ends this login (the token used for this request)."""
        request.auth.delete()
        return _no_content()


class LogoutAllView(ApiView):
    @extend_schema(request=None, responses={204: None})
    def post(self, request):
        """Ends every login of the user, on all devices."""
        AuthToken.objects.filter(user=request.user).delete()
        return _no_content()


class SendVerificationCodeView(ApiView):
    throttles = {"POST": limit("email", "5/hour")}

    @extend_schema(request=None, responses={204: None})
    def post(self, request):
        """Emails a new verification code (the previous one stops working)."""
        if request.user.is_email_verified:
            raise ApiError(409, "Your email is already verified.")
        send_code(request.user, OneTimeCode.Purpose.VERIFY_EMAIL)
        return _no_content()


class VerifyEmailView(ApiView):
    throttles = {"POST": limit("verify-email", "20/hour")}

    @extend_schema(request=CodeSerializer, responses={204: None})
    def post(self, request):
        """Marks the email as verified with the emailed code. Already verified: nothing to do (204)."""
        code = body(request, CodeSerializer)["code"]
        user = request.user
        if not user.is_email_verified:
            if not OneTimeCode.consume(user, OneTimeCode.Purpose.VERIFY_EMAIL, code):
                raise ApiError(400, "The code is not correct or has expired.")
            user.is_email_verified = True
            user.save(update_fields=["is_email_verified"])
        return _no_content()


class ChangeEmailView(ApiView):
    throttles = {"PUT": limit("email", "5/hour")}

    @extend_schema(request=EmailChangeSerializer, responses=MyProfileSerializer)
    def put(self, request):
        """Changes the email (password required). The new email must be verified again."""
        data = body(request, EmailChangeSerializer)
        user = request.user
        if not user.check_password(data["password"]):
            raise ApiError(403, "The password is not correct.")
        email = data["email"].lower()
        if User.objects.filter(email__iexact=email).exclude(pk=user.pk).exists():
            raise ApiError(409, "An account with this email already exists.")
        if email != user.email:
            user.email = email
            user.is_email_verified = False
            user.save(update_fields=["email", "is_email_verified"])
            send_code(user, OneTimeCode.Purpose.VERIFY_EMAIL)
        return Response(out(MyProfileSerializer, my_profile(user), request))


class ChangePasswordView(ApiView):
    throttles = {"PUT": limit("change-password", "10/hour")}

    @extend_schema(request=PasswordChangeSerializer, responses={204: None})
    def put(self, request):
        """Changes the password and logs out the other devices."""
        data = body(request, PasswordChangeSerializer)
        user = request.user
        if not user.check_password(data["current_password"]):
            raise ApiError(403, "The current password is not correct.")
        if data["current_password"] == data["new_password"]:
            raise ApiError(422, "The new password must be different from the current one.")
        validate_password(data["new_password"], user)
        user.set_password(data["new_password"])
        user.save(update_fields=["password"])
        AuthToken.objects.filter(user=user).exclude(pk=request.auth.pk).delete()
        return _no_content()


class PasswordResetRequestView(ApiView):
    permissions = {"POST": PUBLIC}
    throttles = {"POST": AUTH_LIMIT}

    @extend_schema(request=PasswordResetRequestSerializer, responses={204: None})
    def post(self, request):
        """Emails a reset code. Always answers 204, so it can't be used to find out who has an account."""
        email = body(request, PasswordResetRequestSerializer)["email"]
        user = User.objects.filter(email__iexact=email, is_active=True).first()
        if user is not None:
            send_code(user, OneTimeCode.Purpose.RESET_PASSWORD)
        return _no_content()


class PasswordResetConfirmView(ApiView):
    permissions = {"POST": PUBLIC}
    throttles = {"POST": AUTH_LIMIT}

    @extend_schema(request=PasswordResetConfirmSerializer, responses={204: None})
    def post(self, request):
        """Sets a new password with the emailed code. Every device is logged out."""
        data = body(request, PasswordResetConfirmSerializer)
        user = User.objects.filter(email__iexact=data["email"], is_active=True).first()
        # The password is checked before the code is used up, so a weak password doesn't cost the code.
        # Unknown emails get the same check (against a stand-in user): the answer must not tell who has an account.
        validate_password(data["new_password"], user or User(email=data["email"]))
        if user is None or not OneTimeCode.consume(user, OneTimeCode.Purpose.RESET_PASSWORD, data["code"]):
            raise ApiError(400, "The code is not correct or has expired.")
        user.set_password(data["new_password"])
        # Receiving the code proves the user owns the email.
        user.is_email_verified = True
        user.save(update_fields=["password", "is_email_verified"])
        AuthToken.objects.filter(user=user).delete()
        return _no_content()


class DeleteAccountView(ApiView):
    throttles = {"POST": limit("delete-account", "10/hour")}

    @extend_schema(request=PasswordSerializer, responses={204: None})
    def post(self, request):
        """Deletes the account and everything that belongs to it. Needs the password."""
        password = body(request, PasswordSerializer)["password"]
        user = request.user
        if not user.check_password(password):
            raise ApiError(403, "The password is not correct.")
        if user.is_superuser:
            raise ApiError(403, "Admin accounts can't be deleted from the API.")
        user.delete()
        return _no_content()
