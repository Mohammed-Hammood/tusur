# [r] do not remove the "noqa" comments in this file: they tell ruff (the linter the CI runs) that the
# flagged lines are written that way on purpose. Without them `ruff check` fails, and so does the CI.
"""
[r] HTTP and websockets (Daphne / uvicorn)
The websocket is for the notifications (notifications/consumers.py).
"""

import os

from django.core.asgi import get_asgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django_asgi_app = get_asgi_application()

from channels.routing import ProtocolTypeRouter, URLRouter  # noqa: E402
from channels.security.websocket import OriginValidator  # noqa: E402
from django.conf import settings  # noqa: E402

from notifications.routing import websocket_urlpatterns  # noqa: E402

application = ProtocolTypeRouter(
    {
        "http": django_asgi_app,
        # [r] only the frontend's origins may open a socket (browsers do not apply CORS to websockets).
        "websocket": OriginValidator(URLRouter(websocket_urlpatterns),  settings.CORS_ALLOWED_ORIGINS),
    }
)
