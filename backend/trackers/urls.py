from django.urls import path

from . import views

urlpatterns = [
    path("", views.TrackersView.as_view()),
    path("/progress", views.ProgressView.as_view()),
    path("/analytics", views.AnalyticsView.as_view()),
    path("/export", views.TrackersExportView.as_view()),
    path("/import", views.TrackersImportView.as_view()),
    path("/shared/<str:token>", views.SharedTrackerView.as_view()),
    path("/shared/<str:token>/viewed", views.SharedTrackerViewedView.as_view()),
    path("/<int:tracker_id>", views.TrackerView.as_view()),
    path("/<int:tracker_id>/share-links", views.TrackerShareLinksView.as_view()),
    path("/<int:tracker_id>/share-links/<int:link_id>", views.TrackerShareLinkView.as_view()),
    path("/<int:tracker_id>/tasks", views.TasksView.as_view()),
    path("/<int:tracker_id>/task-titles", views.TaskTitlesView.as_view()),
    path("/<int:tracker_id>/export", views.TrackerTasksExportView.as_view()),
    path("/<int:tracker_id>/import", views.TrackerTasksImportView.as_view()),
    path("/tasks/running", views.RunningTaskView.as_view()),
    path("/tasks/<int:task_id>", views.TaskView.as_view()),
    path("/tasks/<int:task_id>/start", views.StartTaskView.as_view()),
    path("/tasks/<int:task_id>/stop", views.StopTaskView.as_view()),
    path("/tasks/<int:task_id>/select", views.SelectTaskView.as_view()),
]
