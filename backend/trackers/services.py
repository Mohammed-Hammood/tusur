from datetime import datetime, time, timedelta

from django.db import transaction
from django.db.models import Q, Sum
from django.utils import timezone

from .models import Task, Tracker


def _stop(task: Task, now: datetime) -> None:
    if task.started_at is not None:
        task.duration_ms += max(0, int((now - task.started_at).total_seconds() * 1000))
        task.started_at = None
        task.save(update_fields=["duration_ms", "started_at", "updated_at"])


@transaction.atomic
def stop_task(task: Task) -> Task:
    task = Task.objects.select_for_update().get(pk=task.pk)
    _stop(task, timezone.now())
    return task


@transaction.atomic
def start_task(task: Task) -> Task:
    """Starts the task's timer. One timer runs at a time per user: the running one is stopped first."""
    now = timezone.now()
    running = Task.objects.select_for_update().filter(tracker__owner_id=task.tracker.owner_id, started_at__isnull=False)
    for other in running.exclude(pk=task.pk):
        _stop(other, now)
    task = Task.objects.select_for_update().select_related("tracker").get(pk=task.pk)
    if task.started_at is None:
        task.started_at = now
        task.save(update_fields=["started_at", "updated_at"])
    make_current(task)
    return task


@transaction.atomic
def make_current(task: Task) -> None:
    """Selects the task on its tracker page (one current task per tracker). Statuses never change by themselves."""
    Task.objects.filter(tracker=task.tracker, is_current=True).exclude(pk=task.pk).update(is_current=False)
    task.is_current = True
    task.save(update_fields=["is_current", "updated_at"])


def analytics(user, start, end, tracker_id: int | None) -> dict:
    """Time spent: in total, during [start, end] (by the day the task was created), and per tracker."""
    tz = timezone.get_current_timezone()
    period = (
        timezone.make_aware(datetime.combine(start, time.min), tz),
        timezone.make_aware(datetime.combine(end + timedelta(days=1), time.min), tz),
    )
    tasks = Task.objects.filter(tracker__owner=user)
    if tracker_id is not None:
        tasks = tasks.filter(tracker_id=tracker_id)
    in_period = Q(created_at__gte=period[0], created_at__lt=period[1])

    total_ms = tasks.aggregate(ms=Sum("duration_ms"))["ms"] or 0
    period_ms = tasks.filter(in_period).aggregate(ms=Sum("duration_ms"))["ms"] or 0
    per_tracker = {
        row["tracker_id"]: row
        for row in tasks.filter(in_period).values("tracker_id", "tracker__title").annotate(ms=Sum("duration_ms"))
    }

    # The running timer counts too.
    running = tasks.filter(started_at__isnull=False).select_related("tracker").first()
    if running is not None:
        extra = running.elapsed_ms - running.duration_ms
        total_ms += extra
        if period[0] <= running.created_at < period[1]:
            period_ms += extra
            row = per_tracker.setdefault(
                running.tracker_id, {"tracker_id": running.tracker_id, "tracker__title": running.tracker.title, "ms": 0}
            )
            row["ms"] = (row["ms"] or 0) + extra

    trackers = [
        {"tracker_id": r["tracker_id"], "title": r["tracker__title"], "period_ms": r["ms"] or 0}
        for r in per_tracker.values()
    ]
    return {
        "total_ms": total_ms,
        "period_ms": period_ms,
        "trackers": sorted(trackers, key=lambda g: -g["period_ms"]),
        "running_task": running,
        "tasks_count": tasks.count(),
        "trackers_count": Tracker.objects.filter(owner=user).count(),
    }
