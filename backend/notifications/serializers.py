from rest_framework import serializers

from profiles.serializers import AuthorSerializer

from .models import Notification


class NotificationSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    verb = serializers.ChoiceField(choices=Notification.Verb.choices)
    message = serializers.CharField(source="get_verb_display")
    actor = AuthorSerializer(allow_null=True)
    target_type = serializers.CharField()
    target_id = serializers.IntegerField(allow_null=True)
    data = serializers.JSONField()
    is_read = serializers.BooleanField()
    created_at = serializers.DateTimeField()


class NotificationFilterSerializer(serializers.Serializer):
    is_read = serializers.BooleanField(required=False, allow_null=True, default=None, help_text="Leave out: all.")
    verb = serializers.ChoiceField(choices=Notification.Verb.choices, required=False)
    before = serializers.IntegerField(
        min_value=1, required=False, help_text="Only the notifications older than this id (load older)."
    )


class NotificationListSerializer(serializers.Serializer):
    items = NotificationSerializer(many=True)
    count = serializers.IntegerField()
    unread = serializers.IntegerField(help_text="Unread notifications of the user (all of them, whatever the filters).")


class UnreadCountSerializer(serializers.Serializer):
    unread = serializers.IntegerField()


class ReadSerializer(serializers.Serializer):
    is_read = serializers.BooleanField(default=True)


class ClearSerializer(serializers.Serializer):
    only_read = serializers.BooleanField(default=True, help_text="false: the unread notifications are deleted too.")
