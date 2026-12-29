import re
from datetime import timedelta

from django.core import mail
from django.utils import timezone

from accounts.models import AuthToken, User

from .conftest import Api

PASSWORD = "a-Strong-pass-123"


def _code_from_last_email() -> str:
    return re.search(r"\b(\d{6})\b", mail.outbox[-1].body).group(1)


def test_register_returns_a_working_token_and_sends_a_code(anon):
    res = anon.post(
        "/accounts/register",
        {"email": "mohammed@yandex.ru", "password": PASSWORD, "first_name": "Mohammed", "last_name": "Hammood"},
    )
    assert res.status_code == 201, res.json()
    body = res.json()
    assert body["profile"]["email"] == "mohammed@yandex.ru"
    assert body["profile"]["first_name"] == "Mohammed"
    assert body["profile"]["is_email_verified"] is False
    assert len(mail.outbox) == 1  # [r] the verification code

    res = anon.client.get("/api/profiles/me", HTTP_AUTHORIZATION=f"Token {body['token']}")
    assert res.status_code == 200
    assert res.json()["handle"].startswith("id")


def test_register_rejects_duplicates_and_weak_passwords(anon, user):
    assert anon.post("/accounts/register", {"email": user.email, "password": PASSWORD}).status_code == 409
    res = anon.post("/accounts/register", {"email": "x@example.com", "password": "12345678"})
    assert res.status_code == 422


def test_login(anon, user):
    assert anon.post("/accounts/login", {"email": user.email, "password": "wrong-password"}).status_code == 401
    res = anon.post("/accounts/login", {"email": user.email.upper(), "password": PASSWORD})
    assert res.status_code == 200
    assert res.json()["token"]


def test_tokens_are_stored_hashed(user):
    _, raw = AuthToken.objects.issue(user)
    assert not AuthToken.objects.filter(key_hash=raw).exists()
    assert AuthToken.objects.authenticate(raw).user == user


def test_requests_without_valid_token_are_401(anon, user):
    assert anon.get("/profiles/me").status_code == 401
    assert anon.client.get("/api/profiles/me", HTTP_AUTHORIZATION="Token nope").status_code == 401


def test_expired_token_is_refused(api):
    AuthToken.objects.update(expires_at=timezone.now() - timedelta(seconds=1))
    assert api.get("/profiles/me").status_code == 401
    assert not AuthToken.objects.exists()


def test_logout_ends_only_this_token(user):
    phone, laptop = Api(user), Api(user)
    assert phone.post("/accounts/logout").status_code == 204
    assert phone.get("/profiles/me").status_code == 401
    assert laptop.get("/profiles/me").status_code == 200


def test_change_password_logs_out_other_devices(user):
    phone, laptop = Api(user), Api(user)
    res = phone.put("/accounts/password", {"current_password": "wrong", "new_password": "an-Other-pass-456"})
    assert res.status_code == 403
    res = phone.put("/accounts/password", {"current_password": PASSWORD, "new_password": "an-Other-pass-456"})
    assert res.status_code == 204
    assert phone.get("/profiles/me").status_code == 200
    assert laptop.get("/profiles/me").status_code == 401


def test_email_verification(api, user):
    assert api.post("/accounts/email/send-code").status_code == 204
    code = _code_from_last_email()
    wrong = "000000" if code != "000000" else "111111"
    assert api.post("/accounts/email/verify", {"code": wrong}).status_code == 400
    assert api.post("/accounts/email/verify", {"code": code}).status_code == 204
    user.refresh_from_db()
    assert user.is_email_verified
    assert api.get("/profiles/me").json()["is_email_verified"] is True
    assert api.post("/accounts/email/send-code").status_code == 409  # [r] nothing left to verify


def test_verification_code_stops_working_after_too_many_attempts(api, user):
    api.post("/accounts/email/send-code")
    code = _code_from_last_email()
    wrong = "000000" if code != "000000" else "111111"
    for _ in range(5):
        api.post("/accounts/email/verify", {"code": wrong})
    assert api.post("/accounts/email/verify", {"code": code}).status_code == 400


def test_password_reset_verifies_the_email(anon, user):
    anon.post("/accounts/password-reset/request", {"email": user.email})
    data = {"email": user.email, "code": _code_from_last_email(), "new_password": "brand-New-pass-789"}
    assert anon.post("/accounts/password-reset/confirm", data).status_code == 204
    user.refresh_from_db()
    assert user.is_email_verified


def test_reset_code_stops_working_after_too_many_attempts(anon, user):
    anon.post("/accounts/password-reset/request", {"email": user.email})
    code = _code_from_last_email()
    wrong = "000000" if code != "000000" else "111111"
    data = {"email": user.email, "new_password": "brand-New-pass-789"}
    for _ in range(5):
        anon.post("/accounts/password-reset/confirm", {**data, "code": wrong})
    assert anon.post("/accounts/password-reset/confirm", {**data, "code": code}).status_code == 400


def test_weak_password_does_not_use_up_the_reset_code(anon, user):
    anon.post("/accounts/password-reset/request", {"email": user.email})
    data = {"email": user.email, "code": _code_from_last_email()}
    res = anon.post("/accounts/password-reset/confirm", {**data, "new_password": "12345678901"})
    assert res.status_code == 422
    res = anon.post("/accounts/password-reset/confirm", {**data, "new_password": "brand-New-pass-789"})
    assert res.status_code == 204


def test_weak_password_answers_the_same_for_unknown_emails(anon):
    data = {"email": "nobody@example.com", "code": "123456", "new_password": "12345678901"}
    assert anon.post("/accounts/password-reset/confirm", data).status_code == 422


def test_password_reset(anon, user):
    assert anon.post("/accounts/password-reset/request", {"email": "nobody@example.com"}).status_code == 204
    assert len(mail.outbox) == 0  # [r] nothing tells who has an account

    old_session = Api(user)
    assert anon.post("/accounts/password-reset/request", {"email": user.email}).status_code == 204
    code = _code_from_last_email()
    res = anon.post(
        "/accounts/password-reset/confirm",
        {"email": user.email, "code": code, "new_password": "brand-New-pass-789"},
    )
    assert res.status_code == 204
    assert old_session.get("/profiles/me").status_code == 401
    assert anon.post("/accounts/login", {"email": user.email, "password": "brand-New-pass-789"}).status_code == 200
    res = anon.post(
        "/accounts/password-reset/confirm", {"email": user.email, "code": code, "new_password": "x-Another-pass-1"}
    )
    assert res.status_code == 400


def test_change_email_needs_password_and_new_verification(api, user, other_user):
    user.is_email_verified = True
    user.save(update_fields=["is_email_verified"])
    assert api.put("/accounts/email", {"email": "new@example.com", "password": "wrong"}).status_code == 403
    assert api.put("/accounts/email", {"email": other_user.email, "password": PASSWORD}).status_code == 409
    res = api.put("/accounts/email", {"email": "new@example.com", "password": PASSWORD})
    assert res.status_code == 200
    assert res.json()["email"] == "new@example.com"
    assert res.json()["is_email_verified"] is False
    assert mail.outbox[-1].to == ["new@example.com"]  # [r] a code to the new address


def test_delete_account_needs_the_password(api, user):
    assert api.post("/accounts/delete-account", {"password": "wrong"}).status_code == 403
    assert api.post("/accounts/delete-account", {"password": PASSWORD}).status_code == 204
    assert not User.objects.filter(pk=user.pk).exists()


def test_login_is_rate_limited_per_ip(anon, user):
    def attempt(ip: str) -> int:
        return anon.post("/accounts/login", {"email": user.email, "password": "wrong"}, REMOTE_ADDR=ip).status_code

    codes = [attempt("10.0.0.1") for _ in range(11)]
    assert codes[:10] == [401] * 10
    assert codes[-1] == 429
    assert attempt("10.0.0.2") == 401  # [r] another visitor is not blocked


def test_rate_limits_have_separate_counters(anon, api, user):
    """The 5/hour email limit must not be eaten by the user's other requests."""
    for _ in range(10):
        assert api.get("/profiles/me").status_code == 200
    assert api.post("/accounts/email/send-code").status_code == 204
    assert api.put("/accounts/email", {"email": "other@example.com", "password": PASSWORD}).status_code == 200
