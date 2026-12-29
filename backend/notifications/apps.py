from django.apps import AppConfig, apps
from django.db.models.signals import post_delete, post_save


class NotificationsConfig(AppConfig):
    name = "notifications"

    def ready(self) -> None:
        from .models import Notification
        from .realtime import publish_on_commit
        from .services import forget_target

        def _changed(sender, instance, **kwargs) -> None:
            publish_on_commit(instance.recipient_id)

        # [r] Every created, changed or deleted notification is pushed to the recipient's open tabs (realtime.py).
        post_save.connect(_changed, sender=Notification, weak=False, dispatch_uid="notifications-push-save")
        post_delete.connect(_changed, sender=Notification, weak=False, dispatch_uid="notifications-push-delete")

        def _forget(sender, instance, **kwargs) -> None:
            forget_target(instance)

        # [r] The models notifications can be about (they describe themselves with `notification_data`):
        # when one is deleted, its notifications go too. Connected per model, so the other models keep
        # Django's fast bulk deletes.
        for model in apps.get_models():
            if hasattr(model, "notification_data"):
                post_delete.connect(_forget, sender=model, weak=False, dispatch_uid=f"forget-{model._meta.label}")
