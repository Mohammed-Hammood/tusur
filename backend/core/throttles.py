"""
Rate limits. Every limit has its own `scope`, so its counter is separate from the others
(e.g. a per-minute and a per-day limit of the same endpoint never share a counter).
Logged in users are counted per user, anonymous requests per IP (see NUM_PROXIES behind a proxy).
"""

from rest_framework.throttling import SimpleRateThrottle


class Throttle(SimpleRateThrottle):
    scope = "api"
    rate = "300/min"

    def get_cache_key(self, request, view) -> str:
        user = request.user
        ident = f"user-{user.pk}" if user and user.is_authenticated else self.get_ident(request)
        return self.cache_format % {"scope": self.scope, "ident": ident}


def limit(scope: str, *rates: str) -> list[type[Throttle]]:
    """`limit("login", "10/min", "100/day")` → one throttle class per rate, each with its own counter."""
    return [
        type(f"Throttle_{scope}_{i}", (Throttle,), {"scope": f"{scope}:{rate}", "rate": rate})
        for i, rate in enumerate(rates)
    ]
