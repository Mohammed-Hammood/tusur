from django.urls import path

from . import views

urlpatterns = [
    path("", views.ProfilesView.as_view()),
    path("/me", views.MyProfileView.as_view()),
    path("/me/handle", views.MyHandleView.as_view()),
    path("/<str:handle>", views.ProfileView.as_view()),
]
