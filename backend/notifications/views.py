from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.response import Response

from core.pagination import page_of
from core.serializers import body, out, query
from core.views import ApiView

from .models import Notification
from .realtime import publish_on_commit
from .serializers import (
    ClearSerializer,
    NotificationFilterSerializer,
    NotificationListSerializer,
    NotificationSerializer,
    ReadSerializer,
    UnreadCountSerializer,
)
from .services import unread_count


def _mine(request):
    return Notification.objects.filter(recipient=request.user).select_related("actor__profile__avatar")


class NotificationsView(ApiView):
    @extend_schema(parameters=[NotificationFilterSerializer], responses=NotificationListSerializer)
    def get(self, request):
        """The notifications of the logged in user, newest first."""
        filters = query(request, NotificationFilterSerializer)
        notifications = _mine(request)
        if filters["is_read"] is not None:
            notifications = notifications.filter(is_read=filters["is_read"])
        if "verb" in filters:
            notifications = notifications.filter(verb=filters["verb"])
        if "before" in filters:
            notifications = notifications.filter(id__lt=filters["before"])
        page, count = page_of(request, notifications.order_by("-created_at", "-id"))
        items = NotificationSerializer(page, many=True, context={"request": request}).data
        return Response({"items": items, "count": count, "unread": unread_count(request.user.pk)})

    @extend_schema(parameters=[ClearSerializer], responses={204: None})
    def delete(self, request):
        """Deletes the read notifications (`?only_read=false`: all of them)."""
        notifications = Notification.objects.filter(recipient=request.user)
        if query(request, ClearSerializer)["only_read"]:
            notifications = notifications.filter(is_read=True)
        notifications.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class UnreadCountView(ApiView):
    @extend_schema(responses=UnreadCountSerializer)
    def get(self, request):
        return Response({"unread": unread_count(request.user.pk)})


class ReadAllView(ApiView):
    @extend_schema(request=None, responses={204: None})
    def post(self, request):
        # a bulk update sends no signals, so the open tabs are told here
        if Notification.objects.filter(recipient=request.user, is_read=False).update(is_read=True):
            publish_on_commit(request.user.pk)
        return Response(status=status.HTTP_204_NO_CONTENT)


class NotificationView(ApiView):
    @extend_schema(responses=NotificationSerializer)
    def get(self, request, notification_id: int):
        return Response(out(NotificationSerializer, get_object_or_404(_mine(request), id=notification_id), request))

    @extend_schema(request=ReadSerializer, responses=NotificationSerializer)
    def patch(self, request, notification_id: int):
        """Marks the notification as read (`is_read: false`: unread again)."""
        notification = get_object_or_404(_mine(request), id=notification_id)
        is_read = body(request, ReadSerializer)["is_read"]
        if notification.is_read != is_read:
            notification.is_read = is_read
            notification.save(update_fields=["is_read"])
        return Response(out(NotificationSerializer, notification, request))

    @extend_schema(responses={204: None})
    def delete(self, request, notification_id: int):
        get_object_or_404(_mine(request), id=notification_id).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
