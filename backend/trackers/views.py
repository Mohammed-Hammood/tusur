from django.db import transaction
from django.db.models import F, Prefetch, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.response import Response

from core.exceptions import ApiError
from core.pagination import paginated, paginated_schema
from core.serializers import body, out, query
from core.utils import apply_changes
from core.views import PUBLIC, ApiView
from images.models import Image

from .models import Status as TrackerStatus
from .models import Task, Tracker, TrackerShareLink
from .serializers import (
    MAX_SHARE_LINKS,
    AnalyticsFilterSerializer,
    AnalyticsSerializer,
    ImportResultSerializer,
    ProgressSerializer,
    SharedTrackerSerializer,
    ShareLinkCreateSerializer,
    ShareLinkSerializer,
    ShareLinkUpdateSerializer,
    TaskCreateSerializer,
    TaskFilterSerializer,
    TaskSerializer,
    TasksImportSerializer,
    TaskUpdateSerializer,
    TrackerCreateSerializer,
    TrackerFilterSerializer,
    TrackerSerializer,
    TrackersExportSerializer,
    TrackersImportSerializer,
    TrackerTasksExportSerializer,
    TrackerUpdateSerializer,
)
from .services import analytics, make_current, start_task, stop_task

TRACKER_ORDERING = {"updated": "-updated_at", "newest": "-created_at", "oldest": "created_at"}
TASK_ORDERING = {"newest": "-created_at", "oldest": "created_at", "updated": "-updated_at"}


def _no_content() -> Response:
    return Response(status=status.HTTP_204_NO_CONTENT)


def _my_trackers(request):
    return Tracker.objects.filter(owner=request.user).select_related("cover")


def _my_tracker(request, tracker_id: int) -> Tracker:
    return get_object_or_404(_my_trackers(request), id=tracker_id)


def _my_task(request, task_id: int) -> Task:
    return get_object_or_404(Task.objects.select_related("tracker"), id=task_id, tracker__owner=request.user)


def _check_refs(request, data: dict) -> None:
    cover_id = data.get("cover_id")
    if (
        cover_id is not None
        and not Image.objects.filter(Q(in_gallery=True) | Q(uploaded_by=request.user), id=cover_id).exists()
    ):
        raise ApiError(422, f"cover_id: image {cover_id} does not exist.")


# --- Trackers ---


class TrackersView(ApiView):
    @extend_schema(parameters=[TrackerFilterSerializer], responses=paginated_schema(TrackerSerializer))
    def get(self, request):
        filters = query(request, TrackerFilterSerializer)
        trackers = _my_trackers(request).search(filters["query"])
        if filters["status"] != "all":
            trackers = trackers.filter(status=filters["status"])
        if filters["type"] != "all":
            trackers = trackers.filter(type=filters["type"])
        if filters.get("archived") is not None:
            trackers = trackers.filter(archived=filters["archived"])
        return paginated(request, trackers.order_by(TRACKER_ORDERING[filters["order"]]), TrackerSerializer)

    @extend_schema(request=TrackerCreateSerializer, responses={201: TrackerSerializer})
    def post(self, request):
        data = body(request, TrackerCreateSerializer)
        _check_refs(request, data)
        tracker = Tracker.objects.create(owner=request.user, **data)
        return Response(out(TrackerSerializer, tracker, request), status=status.HTTP_201_CREATED)


class ProgressView(ApiView):
    @extend_schema(responses=ProgressSerializer)
    def get(self, request):
        counted = Tracker.objects.filter(owner=request.user, count_in_progress=True)
        return Response({"total": counted.count(), "completed": counted.filter(status=TrackerStatus.COMPLETED).count()})


class AnalyticsView(ApiView):
    @extend_schema(parameters=[AnalyticsFilterSerializer], responses=AnalyticsSerializer)
    def get(self, request):
        filters = query(request, AnalyticsFilterSerializer)
        tracker_id = filters.get("tracker_id")
        if tracker_id is not None:
            _my_tracker(request, tracker_id)
        result = analytics(request.user, filters["start"], filters["end"], tracker_id)
        return Response(out(AnalyticsSerializer, result, request))


def _valid_link(token: str) -> TrackerShareLink:
    """The link of `token`: 404 when there is none (never made, or deleted), 410 when it has expired."""
    link = get_object_or_404(
        TrackerShareLink.objects.select_related("tracker__cover", "tracker__owner__profile__avatar"), token=token
    )
    if link.is_expired:
        raise ApiError(410, "This link has expired.")
    return link


class SharedTrackerView(ApiView):
    permissions = {"GET": PUBLIC}

    @extend_schema(responses={200: SharedTrackerSerializer, 404: None, 410: None})
    def get(self, request, token: str):
        """A tracker shared with a secret link: the tracker, all its tasks and its owner. Read only, no login needed."""
        link = _valid_link(token)
        shared = {
            "tracker": link.tracker,
            "tasks": link.tracker.tasks.order_by("-created_at"),
            "owner": link.tracker.owner,
            "expires_at": link.expires_at,
        }
        return Response(out(SharedTrackerSerializer, shared, request))


class SharedTrackerViewedView(ApiView):
    permissions = {"POST": PUBLIC}

    @extend_schema(request=None, responses={204: None, 404: None, 410: None})
    def post(self, request, token: str):
        """
        Counts one opening of the shared page (the page calls it once; its refreshes don't count).
        The owner opening their own link is not counted.
        """
        link = _valid_link(token)
        if request.user.id != link.tracker.owner_id:
            TrackerShareLink.objects.filter(pk=link.pk).update(views=F("views") + 1, last_viewed_at=timezone.now())
        return _no_content()


class TrackerView(ApiView):
    @extend_schema(responses=TrackerSerializer)
    def get(self, request, tracker_id: int):
        return Response(out(TrackerSerializer, _my_tracker(request, tracker_id), request))

    @extend_schema(request=TrackerUpdateSerializer, responses=TrackerSerializer)
    def patch(self, request, tracker_id: int):
        tracker = _my_tracker(request, tracker_id)
        changes = body(request, TrackerUpdateSerializer, partial=True)
        _check_refs(request, changes)
        apply_changes(tracker, changes)
        tracker.save()
        return Response(out(TrackerSerializer, _my_tracker(request, tracker_id), request))

    @extend_schema(responses={204: None})
    def delete(self, request, tracker_id: int):
        _my_tracker(request, tracker_id).delete()
        return _no_content()


def _my_share_link(request, tracker_id: int, link_id: int) -> TrackerShareLink:
    return get_object_or_404(TrackerShareLink, id=link_id, tracker=_my_tracker(request, tracker_id))


class TrackerShareLinksView(ApiView):
    @extend_schema(responses=ShareLinkSerializer(many=True))
    def get(self, request, tracker_id: int):
        """The share links of the tracker (expired ones too, until the owner deletes them), newest first."""
        links = _my_tracker(request, tracker_id).share_links.all()
        return Response([out(ShareLinkSerializer, link, request) for link in links])

    @extend_schema(request=ShareLinkCreateSerializer, responses={201: ShareLinkSerializer})
    def post(self, request, tracker_id: int):
        """Creates a new secret link: anyone who has it can see the tracker and its tasks (read only)."""
        tracker = _my_tracker(request, tracker_id)
        data = body(request, ShareLinkCreateSerializer)
        if tracker.share_links.count() >= MAX_SHARE_LINKS:
            raise ApiError(409, f"A tracker can't have more than {MAX_SHARE_LINKS} share links.")
        link = TrackerShareLink.objects.create(tracker=tracker, **data)
        return Response(out(ShareLinkSerializer, link, request), status=status.HTTP_201_CREATED)


class TrackerShareLinkView(ApiView):
    @extend_schema(request=ShareLinkUpdateSerializer, responses=ShareLinkSerializer)
    def patch(self, request, tracker_id: int, link_id: int):
        """Renames the link or changes its expiry (an expired link can be extended this way)."""
        link = _my_share_link(request, tracker_id, link_id)
        apply_changes(link, body(request, ShareLinkUpdateSerializer, partial=True))
        link.save()
        return Response(out(ShareLinkSerializer, link, request))

    @extend_schema(responses={204: None})
    def delete(self, request, tracker_id: int, link_id: int):
        """Deletes the link: it stops working at once."""
        _my_share_link(request, tracker_id, link_id).delete()
        return _no_content()


# --- Tasks ---


class TasksView(ApiView):
    @extend_schema(parameters=[TaskFilterSerializer], responses=paginated_schema(TaskSerializer))
    def get(self, request, tracker_id: int):
        filters = query(request, TaskFilterSerializer)
        tasks = _my_tracker(request, tracker_id).tasks.filter(archived=filters["archived"])
        if filters["status"] != "all":
            tasks = tasks.filter(status=filters["status"])
        text = filters["query"].strip()
        if text:
            tasks = tasks.filter(Q(title__icontains=text) | Q(note__icontains=text))
        return paginated(request, tasks.order_by(TASK_ORDERING[filters["order"]]), TaskSerializer)

    @extend_schema(request=TaskCreateSerializer, responses={201: TaskSerializer})
    @transaction.atomic
    def post(self, request, tracker_id: int):
        tracker = _my_tracker(request, tracker_id)
        data = body(request, TaskCreateSerializer)
        start = data.pop("start")
        task = Task.objects.create(tracker=tracker, **data)
        if start:
            task = start_task(task)
        else:
            make_current(task)
        return Response(out(TaskSerializer, task, request), status=status.HTTP_201_CREATED)


class TaskTitlesView(ApiView):
    @extend_schema(responses=list[str])
    def get(self, request, tracker_id: int):
        """The titles already used in this tracker (suggestions for a new task)."""
        tracker = _my_tracker(request, tracker_id)
        return Response(list(tracker.tasks.order_by("title").values_list("title", flat=True).distinct()[:200]))


class RunningTaskView(ApiView):
    @extend_schema(responses={200: TaskSerializer, 204: None})
    def get(self, request):
        """The task whose timer is running (204 when none)."""
        task = Task.objects.filter(tracker__owner=request.user, started_at__isnull=False).first()
        return Response(out(TaskSerializer, task, request)) if task else _no_content()


class TaskView(ApiView):
    @extend_schema(request=TaskUpdateSerializer, responses=TaskSerializer)
    def patch(self, request, task_id: int):
        task = _my_task(request, task_id)
        changes = body(request, TaskUpdateSerializer, partial=True)
        if changes.get("archived") and task.is_running:
            stop_task(task)
            task.refresh_from_db()
        apply_changes(task, changes)
        if changes.get("archived"):
            task.is_current = False
        task.save()
        return Response(out(TaskSerializer, task, request))

    @extend_schema(responses={204: None})
    def delete(self, request, task_id: int):
        _my_task(request, task_id).delete()
        return _no_content()


class StartTaskView(ApiView):
    @extend_schema(request=None, responses=TaskSerializer)
    def post(self, request, task_id: int):
        """Starts the timer (and stops the one running on another task)."""
        task = _my_task(request, task_id)
        if task.archived:
            raise ApiError(409, "Archived tasks can't be started.")
        return Response(out(TaskSerializer, start_task(task), request))


class StopTaskView(ApiView):
    @extend_schema(request=None, responses=TaskSerializer)
    def post(self, request, task_id: int):
        return Response(out(TaskSerializer, stop_task(_my_task(request, task_id)), request))


class SelectTaskView(ApiView):
    @extend_schema(request=None, responses=TaskSerializer)
    def post(self, request, task_id: int):
        """Makes it the current task of its tracker (without starting the timer)."""
        task = _my_task(request, task_id)
        make_current(task)
        return Response(out(TaskSerializer, task, request))


# --- Export / import ---

# 2: "goals" became "trackers" (with a type)
EXPORT_VERSION = 2
TRACKER_FIELDS = (
    "title",
    "type",
    "description",
    "status",
    "archived",
    "count_in_progress",
)
TASK_FIELDS = ("title", "note", "color", "status", "archived")


def _exported_tasks(tracker: Tracker) -> list[dict]:
    """The tasks of a tracker as they are exported: a running task with the time it shows now."""
    return [
        {
            **{field: getattr(task, field) for field in TASK_FIELDS},
            "duration_ms": task.elapsed_ms,
            "created_at": task.created_at,
        }
        for task in tracker.tasks.order_by("created_at")
    ]


def _import_tasks(tracker: Tracker, tasks: list[dict]) -> int:
    """Adds the tasks (stopped, not current) to the tracker, keeping their dates (never in the future)."""
    now = timezone.now()
    created = Task.objects.bulk_create(
        Task(tracker=tracker, **{k: v for k, v in task.items() if k != "created_at"}) for task in tasks
    )
    for task, data in zip(created, tasks, strict=True):
        if data.get("created_at"):
            Task.objects.filter(pk=task.pk).update(created_at=min(data["created_at"], now))
    return len(created)


class TrackersExportView(ApiView):
    @extend_schema(responses=TrackersExportSerializer)
    def get(self, request):
        """All the trackers of the user with their tasks, as a file to keep or to import elsewhere."""
        trackers = Tracker.objects.filter(owner=request.user).prefetch_related(
            Prefetch("tasks", queryset=Task.objects.order_by("created_at"))
        )
        data = []
        for tracker in trackers.order_by("created_at"):
            item = {field: getattr(tracker, field) for field in TRACKER_FIELDS}
            item["cover_id"] = tracker.cover_id
            # a running task is saved with the time it shows now
            item["tasks"] = [
                {
                    **{field: getattr(task, field) for field in TASK_FIELDS},
                    "duration_ms": task.elapsed_ms,
                    "created_at": task.created_at,
                }
                for task in tracker.tasks.all()
            ]
            data.append(item)
        return Response(
            out(
                TrackersExportSerializer,
                {"version": EXPORT_VERSION, "exported_at": timezone.now(), "trackers": data},
                request,
            )
        )


class TrackersImportView(ApiView):
    @extend_schema(request=TrackersImportSerializer, responses={201: ImportResultSerializer})
    @transaction.atomic
    def post(self, request):
        """Adds the trackers of an export (always as new trackers: nothing is overwritten). Tasks come stopped."""
        trackers = body(request, TrackersImportSerializer)["trackers"]
        usable_covers = set(
            Image.objects.filter(
                Q(in_gallery=True) | Q(uploaded_by=request.user),
                id__in=[g["cover_id"] for g in trackers if g.get("cover_id")],
            ).values_list("id", flat=True)
        )
        tasks_added = 0
        for item in trackers:
            tasks = item.pop("tasks")
            cover_id = item.pop("cover_id", None)
            tracker = Tracker.objects.create(
                owner=request.user, cover_id=cover_id if cover_id in usable_covers else None, **item
            )
            tasks_added += _import_tasks(tracker, tasks)
        result = {"trackers": len(trackers), "tasks": tasks_added}
        return Response(out(ImportResultSerializer, result, request), status=status.HTTP_201_CREATED)


class TrackerTasksExportView(ApiView):
    @extend_schema(responses=TrackerTasksExportSerializer)
    def get(self, request, tracker_id: int):
        """The tasks of one tracker (active and archived), as a file to keep or to import in another tracker."""
        tracker = _my_tracker(request, tracker_id)
        data = {
            "version": EXPORT_VERSION,
            "exported_at": timezone.now(),
            "tracker": tracker.title,
            "tasks": _exported_tasks(tracker),
        }
        return Response(out(TrackerTasksExportSerializer, data, request))


class TrackerTasksImportView(ApiView):
    @extend_schema(request=TasksImportSerializer, responses={201: ImportResultSerializer})
    @transaction.atomic
    def post(self, request, tracker_id: int):
        """Adds the tasks of a file to this tracker (stopped; the current task stays)."""
        tracker = _my_tracker(request, tracker_id)
        tasks = body(request, TasksImportSerializer)["tasks"]
        result = {"trackers": 0, "tasks": _import_tasks(tracker, tasks)}
        return Response(out(ImportResultSerializer, result, request), status=status.HTTP_201_CREATED)
