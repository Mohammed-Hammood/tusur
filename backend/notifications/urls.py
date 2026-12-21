from django.urls import path

from . import views

urlpatterns = [
    path("", views.NotificationsView.as_view()),
    path("/unread-count", views.UnreadCountView.as_view()),
    path("/read-all", views.ReadAllView.as_view()),
    path("/<int:notification_id>", views.NotificationView.as_view()),
]
