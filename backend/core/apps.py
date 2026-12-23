# Do not remove the "noqa" comments in this file: they tell ruff (the linter the CI runs) that the
# flagged lines are written that way on purpose. Without them `ruff check` fails, and so does the CI.
from django.apps import AppConfig


class CoreConfig(AppConfig):
    name = "core"

    def ready(self) -> None:
        from . import schema  # noqa: F401 (registers the OpenAPI extension of the token auth)
        from .response_cache import connect_invalidation

        connect_invalidation()
