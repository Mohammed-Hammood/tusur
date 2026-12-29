from django.utils import timezone
from rest_framework import serializers

from images.serializers import ImageBriefSerializer
from profiles.serializers import AuthorSerializer

TRACKER_TYPES = ("subject", "goal", "language", "skill", "work", "project", "habit", "course")
STATUSES = ("active", "pending", "completed", "closed")


class TrackerSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    title = serializers.CharField()
    type = serializers.ChoiceField(choices=TRACKER_TYPES)
    description = serializers.CharField()
    cover = ImageBriefSerializer(allow_null=True)
    status = serializers.ChoiceField(choices=STATUSES)
    archived = serializers.BooleanField()
    count_in_progress = serializers.BooleanField()
    created_at = serializers.DateTimeField()
    updated_at = serializers.DateTimeField()


class TrackerCreateSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=200)
    type = serializers.ChoiceField(choices=TRACKER_TYPES, default="goal")
    description = serializers.CharField(default="", allow_blank=True)
    cover_id = serializers.IntegerField(required=False, allow_null=True)
    status = serializers.ChoiceField(choices=STATUSES, default="active")
    archived = serializers.BooleanField(default=False)
    count_in_progress = serializers.BooleanField(default=True)


class TrackerUpdateSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=200)
    type = serializers.ChoiceField(choices=TRACKER_TYPES)
    description = serializers.CharField(allow_blank=True)
    cover_id = serializers.IntegerField(allow_null=True)
    status = serializers.ChoiceField(choices=STATUSES)
    archived = serializers.BooleanField()
    count_in_progress = serializers.BooleanField()


class TrackerFilterSerializer(serializers.Serializer):
    query = serializers.CharField(default="", allow_blank=True)
    status = serializers.ChoiceField(choices=("all", *STATUSES), default="all")
    type = serializers.ChoiceField(choices=("all", *TRACKER_TYPES), default="all")
    archived = serializers.BooleanField(required=False, allow_null=True, default=None)
    order = serializers.ChoiceField(choices=("updated", "newest", "oldest"), default="updated")


class ProgressSerializer(serializers.Serializer):
    # [r] trackers counted in the progress, and how many of them are completed

    total = serializers.IntegerField()
    completed = serializers.IntegerField()


class TaskSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    tracker_id = serializers.IntegerField()
    title = serializers.CharField()
    note = serializers.CharField()
    color = serializers.CharField()
    status = serializers.ChoiceField(choices=STATUSES)
    archived = serializers.BooleanField()
    is_current = serializers.BooleanField()
    is_running = serializers.BooleanField()
    started_at = serializers.DateTimeField(allow_null=True)
    duration_ms = serializers.IntegerField()
    elapsed_ms = serializers.IntegerField()
    created_at = serializers.DateTimeField()
    updated_at = serializers.DateTimeField()


class TaskCreateSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=255)
    note = serializers.CharField(max_length=2000, default="", allow_blank=True)
    color = serializers.CharField(max_length=30, default="black")
    status = serializers.ChoiceField(choices=STATUSES, default="active")
    duration_ms = serializers.IntegerField(
        min_value=0, default=0, help_text="Time already spent (work done without the timer)."
    )
    start = serializers.BooleanField(default=False, help_text="Start the timer right away.")


class TaskUpdateSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=255)
    note = serializers.CharField(max_length=2000, allow_blank=True)
    color = serializers.CharField(max_length=30)
    status = serializers.ChoiceField(choices=STATUSES)
    archived = serializers.BooleanField()
    duration_ms = serializers.IntegerField(min_value=0)


class TaskFilterSerializer(serializers.Serializer):
    archived = serializers.BooleanField(default=False)
    status = serializers.ChoiceField(choices=("all", *STATUSES), default="all")
    query = serializers.CharField(default="", allow_blank=True)
    order = serializers.ChoiceField(choices=("newest", "oldest", "updated"), default="newest")


class AnalyticsFilterSerializer(serializers.Serializer):
    start = serializers.DateField()
    end = serializers.DateField()
    tracker_id = serializers.IntegerField(required=False, help_text="Only this tracker (all trackers otherwise).")

    def validate(self, data):
        if data["end"] < data["start"]:
            raise serializers.ValidationError({"end": "end must be on or after start"})
        if (data["end"] - data["start"]).days > 366:
            raise serializers.ValidationError({"end": "the period can't be longer than a year"})
        return data


class TrackerTimeSerializer(serializers.Serializer):
    tracker_id = serializers.IntegerField()
    title = serializers.CharField()
    period_ms = serializers.IntegerField()


class AnalyticsSerializer(serializers.Serializer):
    total_ms = serializers.IntegerField()
    period_ms = serializers.IntegerField()
    trackers = TrackerTimeSerializer(many=True)
    running_task = TaskSerializer(allow_null=True)
    tasks_count = serializers.IntegerField()
    trackers_count = serializers.IntegerField()


MAX_SHARE_LINKS = 20


class ShareLinkSerializer(serializers.Serializer):
    # [r] A share link as its owner sees it

    id = serializers.IntegerField()
    name = serializers.CharField()
    token = serializers.CharField()
    expires_at = serializers.DateTimeField(allow_null=True, help_text="null = never expires.")
    is_expired = serializers.BooleanField()
    views = serializers.IntegerField(help_text="How many times the shared page was opened.")
    last_viewed_at = serializers.DateTimeField(allow_null=True)
    created_at = serializers.DateTimeField()


class ShareLinkCreateSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=100, default="", allow_blank=True)
    expires_at = serializers.DateTimeField(
        required=False, allow_null=True, default=None, help_text="null / missing = never expires."
    )

    def validate_expires_at(self, value):
        if value is not None and value <= timezone.now():
            raise serializers.ValidationError("must be in the future")
        return value


class ShareLinkUpdateSerializer(ShareLinkCreateSerializer):
    name = serializers.CharField(max_length=100, allow_blank=True)
    expires_at = serializers.DateTimeField(allow_null=True, help_text="null = never expires.")


class SharedTrackerSerializer(serializers.Serializer):
    # [r] what the people with the link see: the tracker, all its tasks (archived ones too) and its owner

    tracker = TrackerSerializer()
    tasks = TaskSerializer(many=True)
    owner = AuthorSerializer()
    expires_at = serializers.DateTimeField(allow_null=True)


# ==== [r] Export / import (a JSON file of the user's trackers and tasks) ===

MAX_IMPORTED_TRACKERS = 200
MAX_IMPORTED_TASKS = 1000


class TaskImportSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=255)
    note = serializers.CharField(max_length=2000, default="", allow_blank=True)
    color = serializers.CharField(max_length=30, default="black")
    status = serializers.ChoiceField(choices=STATUSES, default="active")
    archived = serializers.BooleanField(default=False)
    duration_ms = serializers.IntegerField(min_value=0, default=0)
    created_at = serializers.DateTimeField(required=False, help_text="Kept, so the analytics stay the same.")


class TrackerImportSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=200)
    type = serializers.ChoiceField(choices=TRACKER_TYPES, default="goal")
    description = serializers.CharField(default="", allow_blank=True)
    cover_id = serializers.IntegerField(required=False, allow_null=True, help_text="Dropped when unknown here.")
    status = serializers.ChoiceField(choices=STATUSES, default="active")
    archived = serializers.BooleanField(default=False)
    count_in_progress = serializers.BooleanField(default=True)
    tasks = TaskImportSerializer(many=True, default=list, max_length=MAX_IMPORTED_TASKS)


class TrackersImportSerializer(serializers.Serializer):
    trackers = TrackerImportSerializer(many=True, min_length=1, max_length=MAX_IMPORTED_TRACKERS)


class TrackersExportSerializer(serializers.Serializer):
    version = serializers.IntegerField()
    exported_at = serializers.DateTimeField()
    trackers = TrackerImportSerializer(many=True)


class ImportResultSerializer(serializers.Serializer):
    trackers = serializers.IntegerField(help_text="Trackers added.")
    tasks = serializers.IntegerField(help_text="Tasks added.")


class TrackerTasksExportSerializer(serializers.Serializer):
    version = serializers.IntegerField()
    exported_at = serializers.DateTimeField()
    tracker = serializers.CharField(help_text="The title of the tracker (for the reader of the file).")
    tasks = TaskImportSerializer(many=True)


class TasksImportSerializer(serializers.Serializer):
    tasks = TaskImportSerializer(many=True, min_length=1, max_length=MAX_IMPORTED_TASKS)
