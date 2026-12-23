# Do not remove the "noqa" comments in this file: they tell ruff (the linter the CI runs) that the
# flagged lines are written that way on purpose. Without them `ruff check` fails, and so does the CI.
from typing import Any

from rest_framework import serializers

from .choices import CATEGORY_FILTER_VALUES, CATEGORY_VALUES, LANGUAGE_FILTER_VALUES, LANGUAGE_VALUES


class TagSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.CharField()


class DetailSerializer(serializers.Serializer):
    detail = serializers.CharField()


def CategoryField(**kwargs) -> serializers.ChoiceField:  # noqa: N802 (used like a field class)
    return serializers.ChoiceField(choices=CATEGORY_VALUES, **kwargs)


def CategoryFilter(**kwargs) -> serializers.ChoiceField:  # noqa: N802
    return serializers.ChoiceField(choices=CATEGORY_FILTER_VALUES, default="all", **kwargs)


def LanguageField(**kwargs) -> serializers.ChoiceField:  # noqa: N802
    return serializers.ChoiceField(choices=LANGUAGE_VALUES, **kwargs)


def LanguageFilter(**kwargs) -> serializers.ChoiceField:  # noqa: N802
    return serializers.ChoiceField(choices=LANGUAGE_FILTER_VALUES, default="all", **kwargs)


def validated(serializer_class, data, **kwargs) -> dict[str, Any]:
    """Validates `data` (body or query parameters) with `serializer_class`: the clean data, or a 422."""
    serializer = serializer_class(data=data, **kwargs)
    serializer.is_valid(raise_exception=True)
    return serializer.validated_data


def query(request, serializer_class) -> dict[str, Any]:
    return validated(serializer_class, request.query_params)


def body(request, serializer_class, partial: bool = False) -> dict[str, Any]:
    """The request body validated. With `partial=True` (PATCH) only the fields that were sent."""
    return validated(serializer_class, request.data, partial=partial)


def out(serializer_class, instance, request, **context) -> dict:
    return serializer_class(instance, context={"request": request, **context}).data
