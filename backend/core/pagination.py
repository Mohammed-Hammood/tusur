from functools import cache

from django.db.models import QuerySet
from rest_framework import serializers
from rest_framework.response import Response


class PageParams(serializers.Serializer):
    page = serializers.IntegerField(min_value=1, default=1)
    limit = serializers.IntegerField(min_value=1, max_value=100, default=20)


def page_of(request, items: QuerySet | list) -> tuple[list, int]:
    """The requested page (`?page=1&limit=20`, limit 1-100; 422 otherwise) and the total count."""
    params = PageParams(data=request.query_params)
    params.is_valid(raise_exception=True)
    page, size = params.validated_data["page"], params.validated_data["limit"]
    offset = (page - 1) * size
    count = items.count() if isinstance(items, QuerySet) else len(items)
    return list(items[offset : offset + size]), count


def paginated(request, items: QuerySet | list, serializer_class, **context) -> Response:
    """`{"items": [...], "count": <total matching>}`, the answer of every list."""
    page, count = page_of(request, items)
    data = serializer_class(page, many=True, context={"request": request, **context}).data
    return Response({"items": data, "count": count})


@cache
def paginated_schema(serializer_class):
    """The OpenAPI shape of a paginated list of `serializer_class`."""
    return type(
        f"Paginated{serializer_class.__name__.removesuffix('Serializer')}List",
        (serializers.Serializer,),
        {"items": serializer_class(many=True), "count": serializers.IntegerField()},
    )
