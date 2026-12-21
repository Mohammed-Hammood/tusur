"""
Errors of the API: always JSON with the matching HTTP status.

- `{"detail": "..."}` for every error (404, 401, 403, 409, 429, ...), with more fields when an error has them
  (`ApiError(409, "...", existing={...})`);
- validation errors (body, query parameters, model / password validation) are 422 with a list:
  `{"detail": [{"loc": ["field"], "msg": "..."}]}`.
"""

from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import status
from rest_framework.exceptions import APIException, ValidationError
from rest_framework.response import Response
from rest_framework.views import exception_handler as drf_exception_handler


class ApiError(APIException):
    """`raise ApiError(409, "This email is taken.")`; keyword arguments are added to the JSON next to `detail`."""

    def __init__(self, status_code: int, detail: str, **extra) -> None:
        self.status_code = status_code
        self.extra = extra
        super().__init__(detail)


def _flatten(errors, loc: list) -> list[dict]:
    """DRF error trees ({"field": ["msg"], "nested": {...}}) → a flat list of {loc, msg}."""
    if isinstance(errors, dict):
        return [item for key, value in errors.items() for item in _flatten(value, [*loc, key])]
    if isinstance(errors, list):
        if all(not isinstance(e, (dict, list)) for e in errors):
            return [{"loc": loc, "msg": str(e)} for e in errors]
        return [item for i, value in enumerate(errors) for item in _flatten(value, [*loc, i])]
    return [{"loc": loc, "msg": str(errors)}]


def _drop_non_field(items: list[dict]) -> list[dict]:
    for item in items:
        if item["loc"] and item["loc"][0] == "non_field_errors":
            item["loc"] = item["loc"][1:]
    return items


def exception_handler(exc, context):
    if isinstance(exc, DjangoValidationError):
        if hasattr(exc, "message_dict"):
            detail = [{"loc": [field], "msg": msg} for field, msgs in exc.message_dict.items() for msg in msgs]
        else:
            detail = [{"loc": [], "msg": msg} for msg in exc.messages]
        return Response({"detail": detail}, status=status.HTTP_422_UNPROCESSABLE_ENTITY)

    if isinstance(exc, ValidationError):
        detail = _drop_non_field(_flatten(exc.detail, []))
        return Response({"detail": detail}, status=status.HTTP_422_UNPROCESSABLE_ENTITY)

    response = drf_exception_handler(exc, context)
    if response is not None and isinstance(exc, ApiError) and exc.extra:
        response.data.update(exc.extra)
    return response
