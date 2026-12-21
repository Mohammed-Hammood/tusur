from django.urls import path

from . import views

urlpatterns = [
    path("", views.ArticlesView.as_view()),
    path("/<int:article_id>", views.ArticleView.as_view()),
    path("/<int:article_id>/rating", views.ArticleRatingView.as_view()),
    path("/<int:article_id>/ratings", views.ArticleRatersView.as_view()),
    path("/<int:article_id>/comments", views.ArticleCommentsView.as_view()),
    path("/comments/<int:comment_id>", views.ArticleCommentView.as_view()),
    path("/comments/<int:comment_id>/like", views.ArticleCommentLikeView.as_view()),
]
