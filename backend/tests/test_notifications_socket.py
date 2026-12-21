"""The real-time websocket of the unread count (ws(s)://<host>/api/notifications/ws)."""

import asyncio

import pytest
from asgiref.sync import sync_to_async
from channels.testing import WebsocketCommunicator

from accounts.models import AuthToken
from config.asgi import application
from notifications import consumers
from notifications.models import Notification
from notifications.realtime import publish_on_commit
from notifications.services import notify

# on_commit callbacks (the pushes) only run when the test really commits
pytestmark = pytest.mark.django_db(transaction=True)

ORIGIN = (b"origin", b"http://localhost:3000")


def _socket(origin=ORIGIN) -> WebsocketCommunicator:
    return WebsocketCommunicator(application, "/api/notifications/ws", headers=[origin] if origin else [])


async def _login(socket: WebsocketCommunicator, token: str) -> int:
    connected, _ = await socket.connect()
    assert connected
    await socket.send_json_to({"type": "auth", "token": token})
    message = await socket.receive_json_from(timeout=5)
    assert message["type"] == "unread"
    return message["unread"]


def test_socket_pushes_the_unread_count(user, other_user):
    token = AuthToken.objects.issue(user)[1]

    async def scenario():
        socket = _socket()
        try:
            assert await _login(socket, token) == 0
            # another user comments: the count arrives without asking
            await sync_to_async(notify)(other_user, user, "article_commented")
            assert await socket.receive_json_from(timeout=5) == {"type": "unread", "unread": 1}
            # "read all" is a bulk update (no signals): it is pushed by hand
            await sync_to_async(lambda: Notification.objects.filter(recipient=user).update(is_read=True))()
            await sync_to_async(publish_on_commit)(user.pk)
            assert await socket.receive_json_from(timeout=5) == {"type": "unread", "unread": 0}
            # keep-alive
            await socket.send_json_to({"type": "ping"})
            assert await socket.receive_json_from(timeout=5) == {"type": "pong"}
        finally:
            await socket.disconnect()

    asyncio.run(scenario())


def test_socket_only_gets_its_own_user(user, other_user):
    token = AuthToken.objects.issue(user)[1]

    async def scenario():
        socket = _socket()
        try:
            await _login(socket, token)
            await sync_to_async(notify)(user, other_user, "article_commented")
            assert await socket.receive_nothing(timeout=0.3)
        finally:
            await socket.disconnect()

    asyncio.run(scenario())


@pytest.mark.parametrize("first", [{"type": "auth", "token": "not-a-token"}, {"type": "auth"}, {"type": "ping"}])
def test_socket_refuses_a_bad_login(first):
    async def scenario():
        socket = _socket()
        connected, _ = await socket.connect()
        assert connected
        await socket.send_json_to(first)
        assert (await socket.receive_output(timeout=5)) == {"type": "websocket.close", "code": consumers.UNAUTHORIZED}
        await socket.wait()

    asyncio.run(scenario())


def test_socket_closes_without_a_login(monkeypatch):
    monkeypatch.setattr(consumers, "AUTH_TIMEOUT_SECONDS", 0.1)

    async def scenario():
        socket = _socket()
        connected, _ = await socket.connect()
        assert connected
        assert (await socket.receive_output(timeout=5)) == {"type": "websocket.close", "code": consumers.UNAUTHORIZED}
        await socket.wait()

    asyncio.run(scenario())


@pytest.mark.parametrize("origin", [(b"origin", b"https://evil.example"), None])
def test_socket_refuses_other_origins(origin):
    async def scenario():
        connected, _ = await _socket(origin).connect()
        assert not connected

    asyncio.run(scenario())


def test_read_all_endpoint_pushes(api, user, other_user):
    from notifications import realtime

    sent = []
    original = realtime.publish
    realtime.publish = sent.append
    try:
        notify(other_user, user, "article_commented")
        sent.clear()
        assert api.post("/notifications/read-all").status_code == 204
        assert sent == [user.pk]
        # nothing unread: nothing to push
        assert api.post("/notifications/read-all").status_code == 204
        assert sent == [user.pk]
    finally:
        realtime.publish = original
