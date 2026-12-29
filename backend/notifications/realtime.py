"""
[r] Real-time notifications: every change of a user's notifications is pushed to that user's open browser tabs through a websocket.
"""

from __future__ import annotations

import logging

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.db import transaction

log = logging.getLogger(__name__)

# [r] The handler of the consumer that receives it: "notifications.unread" -> NotificationsConsumer.notifications_unread
EVENT_TYPE = "notifications.unread"


def group_name(user_id: int) -> str:
    # [r] the channel-layer group of every open socket of one user
    return f"notifications.user.{user_id}"


def unread_event(user_id: int) -> dict:
    from .services import unread_count

    return {"type": EVENT_TYPE, "unread": unread_count(user_id)}


def publish(user_id: int) -> None:
    # [r] Sends the user's new unread count to the user's open sockets
    try:
        async_to_sync(get_channel_layer().group_send)(group_name(user_id), unread_event(user_id))
    except Exception: 
        log.warning("could not push the notifications of user %s", user_id, exc_info=True)


def publish_on_commit(user_id: int) -> None:
    transaction.on_commit(lambda: publish(user_id))
