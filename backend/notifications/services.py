"""
Creating and removing notifications. Every change is pushed to the recipient's open tabs in real time
(a websocket, see realtime.py and consumers.py).
"""

from django.db import models

from .models import Notification


def unread_count(user_id: int) -> int:
    return Notification.objects.filter(recipient_id=user_id, is_read=False).count()


def _target_fields(target: models.Model | None) -> dict:
    if target is None:
        return {"target_type": "", "target_id": None}
    return {"target_type": target._meta.model_name, "target_id": target.pk}


def notify(actor, recipient, verb: str, target: models.Model | None = None, **extra) -> Notification | None:
    """
    Notifies `recipient` that `actor` did `verb` (nothing when people act on their own things, or when there is
    nobody to tell). `extra` is added to `data` (e.g. the rating).
    """
    if recipient is None or (actor is not None and actor.pk == recipient.pk):
        return None
    fields = _target_fields(target)
    # The same thing again (a like taken back and given again, a new rating...): the old notification goes,
    # so the list never shows twice "Bob liked your comment".
    Notification.objects.filter(recipient=recipient, actor=actor, verb=verb, **fields).delete()
    data = target.notification_data() if hasattr(target, "notification_data") else {}
    return Notification.objects.create(recipient=recipient, actor=actor, verb=verb, data={**data, **extra}, **fields)


def unnotify(actor, recipient, verb: str, target: models.Model | None = None) -> None:
    """Removes the notification again (e.g. the like was taken back)."""
    if recipient is None:
        return
    Notification.objects.filter(recipient=recipient, actor=actor, verb=verb, **_target_fields(target)).delete()


def refresh_target(target: models.Model) -> None:
    """The article / comment changed: its notifications show the new excerpt."""
    for notification in Notification.objects.filter(**_target_fields(target)):
        notification.data = {**notification.data, **target.notification_data()}
        notification.save(update_fields=["data"])


def forget_target(target: models.Model) -> None:
    """The article / comment was deleted: its notifications would lead nowhere."""
    Notification.objects.filter(**_target_fields(target)).delete()
