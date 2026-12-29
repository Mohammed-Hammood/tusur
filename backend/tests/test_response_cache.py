# [r]Anonymous answers of the public pages come from the cache; any change of their data empties it

import pytest

ARTICLE = {"title": "Cached", "summary": "S", "content": "C", "category": "computer_science", "is_public": True}

pytestmark = pytest.mark.django_db(transaction=True)  # [r] the cache is emptied after the commit


def test_article_list_is_cached_and_invalidated(anon, api):
    first = anon.get("/articles")
    assert first["X-Cache"] == "MISS" and first.json()["count"] == 0
    assert anon.get("/articles")["X-Cache"] == "HIT"

    article_id = api.post("/articles", ARTICLE).json()["id"]
    after_create = anon.get("/articles")
    assert after_create["X-Cache"] == "MISS" and after_create.json()["count"] == 1

    anon.get(f"/articles/{article_id}")
    assert anon.get(f"/articles/{article_id}")["X-Cache"] == "HIT"
    api.patch(f"/articles/{article_id}", {"title": "Renamed"})
    page = anon.get(f"/articles/{article_id}")
    assert page["X-Cache"] == "MISS" and page.json()["title"] == "Renamed"


def test_logged_in_users_are_never_served_from_the_cache(anon, api):
    api.post("/articles", {**ARTICLE, "is_public": False})  # a draft: only its author sees it
    assert anon.get("/articles").json()["count"] == 0
    mine = api.get("/articles")
    assert "X-Cache" not in mine and mine.json()["count"] == 1


def test_gallery_is_cached_per_query(anon):
    assert anon.get("/images", {"order": "newest"})["X-Cache"] == "MISS"
    assert anon.get("/images", {"order": "oldest"})["X-Cache"] == "MISS"
    assert anon.get("/images", {"order": "newest"})["X-Cache"] == "HIT"
