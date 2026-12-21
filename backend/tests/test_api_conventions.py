"""The shapes every client relies on: errors, validation errors, lists, auth."""

from .conftest import Api


def test_validation_errors_are_422_with_a_list(anon):
    res = anon.post("/accounts/register", {"email": "not-an-email", "password": "x"})
    assert res.status_code == 422
    detail = res.json()["detail"]
    assert {tuple(item["loc"]) for item in detail} == {("email",), ("password",)}
    assert all(isinstance(item["msg"], str) for item in detail)


def test_query_parameter_errors_are_422(anon):
    res = anon.get("/articles", {"limit": 0})
    assert res.status_code == 422
    assert res.json()["detail"][0]["loc"] == ["limit"]


def test_errors_have_a_detail_message(anon, api):
    assert anon.get("/profiles/me").json() == {"detail": "Authentication credentials were not provided."}
    assert isinstance(api.get("/articles/999999").json()["detail"], str)
    assert api.get("/articles/999999").status_code == 404


def test_lists_are_paginated_the_same_way(anon):
    body = anon.get("/articles", {"page": 2, "limit": 5}).json()
    assert set(body) == {"items", "count"}


def test_bad_token_on_a_public_endpoint_is_treated_as_anonymous(db):
    client = Api()
    res = client.client.get("/api/articles", HTTP_AUTHORIZATION="Token expired-or-wrong")
    assert res.status_code == 200


def test_bearer_scheme_works_too(user):
    token = Api(user).token
    assert Api().client.get("/api/profiles/me", HTTP_AUTHORIZATION=f"Bearer {token}").status_code == 200


def test_writes_401_for_anonymous_403_on_others_content(anon, api, other_api):
    article = {"title": "T", "summary": "S", "content": "C", "category": "computer_science", "is_public": True}
    assert anon.post("/articles", article).status_code == 401
    article_id = api.post("/articles", article).json()["id"]
    res = other_api.delete(f"/articles/{article_id}")
    assert res.status_code == 403
    assert res.json() == {"detail": "You can only change your own articles."}


def test_openapi_schema_is_served(anon):
    res = anon.client.get("/api/openapi.json")
    assert res.status_code == 200
    assert res.json()["info"]["title"] == "World of Technology API"
    assert "/api/articles/{article_id}" in res.json()["paths"]
