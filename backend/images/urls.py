from django.urls import path

from . import views

urlpatterns = [
    path("", views.ImagesView.as_view()),
    path("/upload", views.ImageUploadView.as_view()),
    path("/<int:image_id>", views.ImageView.as_view()),
]
