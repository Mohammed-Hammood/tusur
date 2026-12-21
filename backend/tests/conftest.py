import json
from typing import Any

import pytest
from django.core.cache import cache
from django.test import Client

from accounts.models import AuthToken, User


class Api:
    """A test client for the JSON API, logged in as `user` (or anonymous)."""

    def __init__(self, user: User | None = None) -> None:
        self.client = Client()
        self.user = user
        self.token = AuthToken.objects.issue(user)[1] if user else None

    def _headers(self) -> dict:
        return {"HTTP_AUTHORIZATION": f"Token {self.token}"} if self.token else {}

    def _send(self, method: str, url: str, data: Any = None, **extra):
        kwargs: dict = {**self._headers(), **extra}
        if data is not None:
            kwargs["data"] = json.dumps(data)
            kwargs["content_type"] = "application/json"
        return getattr(self.client, method)(f"/api{url}", **kwargs)

    def get(self, url: str, data: dict | None = None, **extra):
        return self.client.get(f"/api{url}", data=data or {}, **self._headers(), **extra)

    def post(self, url: str, data: Any = None, **extra):
        return self._send("post", url, data, **extra)

    def put(self, url: str, data: Any = None, **extra):
        return self._send("put", url, data, **extra)

    def patch(self, url: str, data: Any = None, **extra):
        return self._send("patch", url, data, **extra)

    def delete(self, url: str, data: Any = None, **extra):
        return self._send("delete", url, data, **extra)


@pytest.fixture(autouse=True)
def _clear_cache():
    """Rate limit counters live in the cache: start every test from zero."""
    cache.clear()
    yield
    cache.clear()


@pytest.fixture
def make_user(db):
    counter = {"n": 0}

    def _make(email: str | None = None, password: str = "a-Strong-pass-123", **extra) -> User:
        counter["n"] += 1
        return User.objects.create_user(email=email or f"user{counter['n']}@example.com", password=password, **extra)

    return _make


@pytest.fixture
def user(make_user) -> User:
    return make_user("alice@example.com")


@pytest.fixture
def other_user(make_user) -> User:
    return make_user("bob@example.com")


@pytest.fixture
def staff(make_user) -> User:
    return make_user("admin@example.com", is_staff=True)


@pytest.fixture
def anon(db) -> Api:
    return Api()


@pytest.fixture
def api(user) -> Api:
    return Api(user)


@pytest.fixture
def other_api(other_user) -> Api:
    return Api(other_user)


@pytest.fixture
def staff_api(staff) -> Api:
    return Api(staff)
