from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from notifications.models import Notification


class Command(BaseCommand):
    help = "Deletes the old notifications (run it daily, e.g. from cron)."

    def add_arguments(self, parser) -> None:
        parser.add_argument("--read-days", type=int, default=30, help="Read notifications older than this go.")
        parser.add_argument("--unread-days", type=int, default=180, help="Unread ones older than this go too.")

    def handle(self, *args, read_days: int, unread_days: int, **options) -> None:
        now = timezone.now()
        read, _ = Notification.objects.filter(is_read=True, created_at__lt=now - timedelta(days=read_days)).delete()
        unread, _ = Notification.objects.filter(
            is_read=False, created_at__lt=now - timedelta(days=unread_days)
        ).delete()
        self.stdout.write(f"Deleted {read} read and {unread} unread notifications.")
