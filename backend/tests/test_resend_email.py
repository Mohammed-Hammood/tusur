import pytest
import requests
from django.core.mail import EmailMultiAlternatives, send_mail

from core import email

from .conftest import Api


class FakeResponse:
    def __init__(self, status_code: int = 200, text: str = '{"id": "1"}') -> None:
        self.status_code = status_code
        self.text = text
        self.ok = status_code < 400


@pytest.fixture
def resend(settings, monkeypatch):
    """The Resend backend with a fake API: the requests it gets, and the answer it gives (`response`)."""
    settings.EMAIL_BACKEND = "core.email.ResendBackend"
    settings.RESEND_API_KEY = "test-key"
    settings.DEFAULT_FROM_EMAIL = "World of Technology <no-reply@worldoftechnology.net>"

    class Fake:
        calls: list[dict] = []
        response = FakeResponse()

    fake = Fake()
    fake.calls = []

    def post(url, **kwargs):
        fake.calls.append({"url": url, **kwargs})
        if isinstance(fake.response, Exception):
            raise fake.response
        return fake.response

    monkeypatch.setattr(email.requests, "post", post)
    return fake


def test_sends_the_email_through_the_api(resend):
    assert send_mail("Hello", "Your code is 123456", None, ["ada@example.com"]) == 1
    (call,) = resend.calls
    assert call["url"] == "https://api.resend.com/emails"
    assert call["headers"] == {"Authorization": "Bearer test-key"}
    assert call["timeout"] == 10
    assert call["json"] == {
        "from": "World of Technology <no-reply@worldoftechnology.net>",
        "to": ["ada@example.com"],
        "subject": "Hello",
        "text": "Your code is 123456",
    }


def test_sends_html_and_the_other_addresses(resend):
    message = EmailMultiAlternatives(
        "Hi", "text", None, ["a@example.com"], cc=["c@example.com"], reply_to=["r@example.com"]
    )
    message.attach_alternative("<p>html</p>", "text/html")
    assert message.send() == 1
    sent = resend.calls[0]["json"]
    assert (sent["text"], sent["html"]) == ("text", "<p>html</p>")
    assert (sent["cc"], sent["reply_to"]) == (["c@example.com"], ["r@example.com"])
    assert "bcc" not in sent


def test_a_refused_email_raises(resend):
    resend.response = FakeResponse(403, "The domain is not verified")
    with pytest.raises(email.ResendError, match="403: The domain is not verified"):
        send_mail("Hello", "text", None, ["ada@example.com"])
    assert send_mail("Hello", "text", None, ["ada@example.com"], fail_silently=True) == 0


@pytest.mark.parametrize("failure", [FakeResponse(429, "daily limit"), requests.ConnectionError("down")])
def test_registering_works_when_the_email_cannot_be_sent(db, resend, failure):
    resend.response = failure
    data = {"email": "new@example.com", "password": "a-Strong-pass-123", "first_name": "Ada", "last_name": "L"}
    assert Api().post("/accounts/register", data).status_code == 201
    assert resend.calls[0]["json"]["to"] == ["new@example.com"]
