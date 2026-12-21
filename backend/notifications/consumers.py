"""
`ws(s)://<host>/api/notifications/ws`: the websocket that pushes the logged in user's unread count.

The token never goes in the URL (URLs end up in logs): the browser opens the socket, then sends it as the
first message. Every message is JSON.

    client -> {"type": "auth", "token": "<token>"}    first, within AUTH_TIMEOUT_SECONDS
    server <- {"type": "unread", "unread": 3}          at once after the login, then after every change
    client -> {"type": "ping"}                         any time after the login (keeps proxies from closing it)
    server <- {"type": "pong"}

The socket is closed with code 4401 when the token is missing, refused, or comes too late.
"""

import asyncio

from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncJsonWebsocketConsumer

from accounts.models import AuthToken

from .realtime import group_name, unread_event

UNAUTHORIZED = 4401
AUTH_TIMEOUT_SECONDS = 10


@database_sync_to_async
def _user_id_of(raw) -> int | None:
    if not isinstance(raw, str) or not raw.strip():
        return None
    token = AuthToken.objects.authenticate(raw.strip())
    return token.user_id if token is not None else None


class NotificationsConsumer(AsyncJsonWebsocketConsumer):
    user_id: int | None = None
    group: str | None = None
    _auth_timer: asyncio.Task | None = None

    async def connect(self) -> None:
        await self.accept()
        self._auth_timer = asyncio.create_task(self._close_unless_authenticated())

    async def _close_unless_authenticated(self) -> None:
        await asyncio.sleep(AUTH_TIMEOUT_SECONDS)
        if self.user_id is None:
            await self.close(code=UNAUTHORIZED)

    async def disconnect(self, code: int) -> None:
        if self._auth_timer is not None:
            self._auth_timer.cancel()
        if self.group is not None:
            await self.channel_layer.group_discard(self.group, self.channel_name)

    async def receive_json(self, content, **kwargs) -> None:
        kind = content.get("type") if isinstance(content, dict) else None
        if self.user_id is None:
            if kind != "auth":
                await self.close(code=UNAUTHORIZED)
                return
            user_id = await _user_id_of(content.get("token"))
            if user_id is None:
                await self.close(code=UNAUTHORIZED)
                return
            self.user_id = user_id
            self._auth_timer.cancel()
            # joined first, then the current count: no change can fall between the two
            self.group = group_name(user_id)
            await self.channel_layer.group_add(self.group, self.channel_name)
            await self.notifications_unread(await database_sync_to_async(unread_event)(user_id))
        elif kind == "ping":
            await self.send_json({"type": "pong"})

    async def notifications_unread(self, event: dict) -> None:
        """Called by the channel layer (realtime.publish)."""
        await self.send_json({"type": "unread", "unread": event["unread"]})
