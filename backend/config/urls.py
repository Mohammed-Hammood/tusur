from django.conf import settings
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path, re_path
from django.views.static import serve
from drf_spectacular.views import SpectacularJSONAPIView, SpectacularSwaggerView


def health(request):
    return JsonResponse({"status": "ok"})


API_APPS = [
    "accounts",
    "profiles",
    "images",
    "articles",
    "trackers",
    "notifications",
]

urlpatterns = [
    path(settings.ADMIN_URL, admin.site.urls),
    path("health/", health),
    # [r] this schema is to generate the frontend types and the interactive docs only in development.
    path("api/openapi.json", SpectacularJSONAPIView.as_view(), name="schema"),
    *[path(f"api/{app}", include(f"{app}.urls")) for app in API_APPS],
]

if settings.DEBUG:
    urlpatterns += [path("api/docs", SpectacularSwaggerView.as_view(url_name="schema"))]
if settings.DEBUG or settings.SERVE_MEDIA:
    # [r] static() does nothing when DEBUG is off, so the route is written out
    urlpatterns += [re_path(r"^media/(?P<path>.*)$", serve, {"document_root": settings.MEDIA_ROOT})]
