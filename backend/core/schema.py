"""OpenAPI (drf-spectacular): token auth and readable operation ids (used to generate the frontend types)."""

import re

from drf_spectacular.extensions import OpenApiAuthenticationExtension
from drf_spectacular.openapi import AutoSchema as BaseAutoSchema


class TokenAuthenticationScheme(OpenApiAuthenticationExtension):
    target_class = "core.auth.TokenAuthentication"
    name = "tokenAuth"

    def get_security_definition(self, auto_schema):
        return {
            "type": "apiKey",
            "in": "header",
            "name": "Authorization",
            "description": "`Token <key>` from /api/accounts/login",
        }


class AutoSchema(BaseAutoSchema):
    def get_operation_id(self) -> str:
        """`GET /api/trackers/{tracker_id}/tasks` → `trackers_tracker_id_tasks_get`: unique and stable."""
        path = re.sub(r"^/api/", "", self.path)
        words = re.sub(r"[^a-zA-Z0-9]+", "_", path).strip("_")
        return f"{words}_{self.method.lower()}"
