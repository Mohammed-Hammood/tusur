"""
Cache of the public read endpoints (Redis in production, see CACHES in settings.py).

Only anonymous GET requests are cached: logged in users can see their own drafts and private images, so their
answers differ per user. The keys carry a version per section ("articles", "images"); any change of the data a
section shows bumps its version (signals connected in `connect_invalidation`), so a stale answer is never served.
RESPONSE_CACHE_SECONDS is only the upper bound of how long an unused answer stays in the cache.
"""

from __future__ import annotations

import functools
import hashlib
import logging

from django.apps import apps
from django.conf import settings
from django.core.cache import cache
from django.db import transaction
from django.db.models.signals import m2m_changed, post_delete, post_save
from rest_framework.response import Response

log = logging.getLogger(__name__)

# Which models each section shows (an article card shows its author's profile and its cover image, ...).
SECTIONS: dict[str, list[str]] = {
    "articles": [
        "articles.Article",
        "articles.ArticleRating",
        "articles.ArticleComment",
        "articles.ArticleCommentLike",
        "profiles.Profile",
        "images.Image",
        "core.Tag",
    ],
    "images": ["images.Image", "core.Tag"],
}


def _version_key(section: str) -> str:
    return f"resp:{section}:version"


def version(section: str) -> int:
    return cache.get_or_set(_version_key(section), 1, timeout=None)


def bump(section: str) -> None:
    """Makes every cached answer of the section stale."""
    try:
        cache.incr(_version_key(section))
    except ValueError:  # not in the cache yet (or evicted): any new value is a new version
        cache.set(_version_key(section), version(section) + 1, timeout=None)


def cached_for_anonymous(section: str):
    """Decorator of an `ApiView.get` method: anonymous answers come from the cache when they can."""

    def decorator(method):
        @functools.wraps(method)
        def wrapper(self, request, *args, **kwargs):
            if request.user.is_authenticated:
                return method(self, request, *args, **kwargs)
            # scheme and host too: uploaded images get absolute URLs built from them (images/serializers.py)
            path = hashlib.sha256(request.build_absolute_uri().encode()).hexdigest()[:32]
            key = f"resp:{section}:v{version(section)}:{path}"
            try:
                data = cache.get(key)
            except Exception:  # the cache is down: answer from the database
                log.warning("response cache unavailable", exc_info=True)
                return method(self, request, *args, **kwargs)
            if data is not None:
                response = Response(data)
                response["X-Cache"] = "HIT"
                return response
            response = method(self, request, *args, **kwargs)
            if response.status_code == 200:
                try:
                    cache.set(key, response.data, timeout=settings.RESPONSE_CACHE_SECONDS)
                except Exception:
                    log.warning("response cache unavailable", exc_info=True)
                response["X-Cache"] = "MISS"
            return response

        return wrapper

    return decorator


def connect_invalidation() -> None:
    """
    Bumps the sections when the data they show is saved or deleted: at once, and again after the commit (an answer
    cached by another request while the transaction was still open would show the old data).
    """
    by_model: dict[str, set[str]] = {}
    for section, labels in SECTIONS.items():
        for label in labels:
            by_model.setdefault(label, set()).add(section)

    for label, sections in by_model.items():
        model = apps.get_model(label)

        def _changed(sender, *args, _sections=frozenset(sections), **kwargs) -> None:
            def _bump() -> None:
                for section in _sections:
                    try:
                        bump(section)
                    except Exception:
                        log.warning("could not invalidate the %s cache", section, exc_info=True)

            _bump()
            transaction.on_commit(_bump)

        uid = f"response-cache-{label}"
        post_save.connect(_changed, sender=model, weak=False, dispatch_uid=f"{uid}-save")
        post_delete.connect(_changed, sender=model, weak=False, dispatch_uid=f"{uid}-delete")
        for field in model._meta.many_to_many:
            through = field.remote_field.through
            m2m_changed.connect(_changed, sender=through, weak=False, dispatch_uid=f"{uid}-{field.name}")
