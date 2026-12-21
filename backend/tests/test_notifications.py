"""Notifications: who gets what from comments, replies, likes and ratings, and the notifications API."""

import pytest

from profiles.models import Profile

ARTICLE = {"title": "Hello", "summary": "S", "content": "C", "category": "computer_science", "is_public": True}


@pytest.fixture
def third_api(make_user):
    from tests.conftest import Api

    return Api(make_user("carol@example.com"))


def _article(api) -> int:
    res = api.post("/articles", ARTICLE)
    assert res.status_code == 201, res.json()
    return res.json()["id"]


def _verbs(api) -> list[str]:
    return [n["verb"] for n in api.get("/notifications").json()["items"]]


def test_comments_replies_and_likes_notify(api, other_api, third_api, user, other_user):
    Profile.objects.filter(user=other_user).update(handle="bob")
    article_id = _article(api)
    # own actions never notify
    own = api.post(f"/articles/{article_id}/comments", {"body": "Mine"}).json()
    api.put(f"/articles/comments/{own['id']}/like")
    assert _verbs(api) == []

    comment = other_api.post(f"/articles/{article_id}/comments", {"body": "Nice   article"}).json()
    item = api.get("/notifications").json()["items"][0]
    assert item["verb"] == "article_commented" and item["actor"]["handle"] == "bob"
    assert item["data"] == {
        "article_id": article_id,
        "article_slug": "hello",
        "comment_id": comment["id"],
        "excerpt": "Nice article",
    }

    # a reply tells the author it answers; the article's author is told once, not twice
    third_api.post(f"/articles/{article_id}/comments", {"body": "Agree", "parent_id": comment["id"]})
    assert _verbs(other_api) == ["comment_replied"]
    third_api.post(f"/articles/{article_id}/comments", {"body": "You too", "parent_id": own["id"]})
    assert _verbs(api) == ["comment_replied", "article_commented", "article_commented"]

    # liking twice or again after taking it back keeps one notification; taking it back removes it
    api.put(f"/articles/comments/{comment['id']}/like")
    api.put(f"/articles/comments/{comment['id']}/like")
    assert _verbs(other_api) == ["comment_liked", "comment_replied"]
    api.delete(f"/articles/comments/{comment['id']}/like")
    assert _verbs(other_api) == ["comment_replied"]

    # editing updates the excerpt, deleting the comment removes its notifications (its replies' too)
    other_api.patch(f"/articles/comments/{comment['id']}", {"body": "Edited"})
    assert api.get("/notifications").json()["items"][-1]["data"]["excerpt"] == "Edited"
    other_api.delete(f"/articles/comments/{comment['id']}")
    assert _verbs(api) == ["comment_replied"]
    assert _verbs(other_api) == []


def test_ratings_notify_and_article_delete_forgets(api, other_api):
    article_id = _article(api)
    other_api.put(f"/articles/{article_id}/rating", {"rating": 4})
    other_api.put(f"/articles/{article_id}/rating", {"rating": 5})
    items = api.get("/notifications").json()["items"]
    assert [(n["verb"], n["data"]["rating"], n["data"]["excerpt"]) for n in items] == [("article_rated", 5, "Hello")]
    api.patch(f"/articles/{article_id}", {"title": "Renamed"})
    assert api.get("/notifications").json()["items"][0]["data"]["excerpt"] == "Renamed"
    assert api.get("/notifications").json()["items"][0]["data"]["article_slug"] == "renamed"
    other_api.delete(f"/articles/{article_id}/rating")
    assert _verbs(api) == []

    other_api.put(f"/articles/{article_id}/rating", {"rating": 3})
    other_api.post(f"/articles/{article_id}/comments", {"body": "Hi"})
    assert len(_verbs(api)) == 2
    api.delete(f"/articles/{article_id}")
    assert _verbs(api) == []


def test_notifications_api(anon, api, other_api):
    assert anon.get("/notifications").status_code == 401
    article_id = _article(api)
    for text in ("one", "two", "three"):
        other_api.post(f"/articles/{article_id}/comments", {"body": text})
    assert api.get("/notifications/unread-count").json() == {"unread": 3}

    page = api.get("/notifications", {"limit": 2}).json()
    assert page["count"] == 3 and page["unread"] == 3
    assert [n["data"]["excerpt"] for n in page["items"]] == ["three", "two"]
    older = api.get("/notifications", {"before": page["items"][-1]["id"]}).json()
    assert [n["data"]["excerpt"] for n in older["items"]] == ["one"]

    first = page["items"][0]["id"]
    # somebody else's notification does not exist for you
    assert other_api.patch(f"/notifications/{first}", {"is_read": True}).status_code == 404
    assert api.patch(f"/notifications/{first}", {"is_read": True}).json()["is_read"] is True
    assert api.get("/notifications", {"is_read": False}).json()["count"] == 2
    api.post("/notifications/read-all")
    assert api.get("/notifications/unread-count").json() == {"unread": 0}

    api.patch(f"/notifications/{first}", {"is_read": False})
    assert api.delete("/notifications").status_code == 204  # the read ones
    assert [n["id"] for n in api.get("/notifications").json()["items"]] == [first]
    assert api.delete(f"/notifications/{first}").status_code == 204
    assert api.get("/notifications").json()["count"] == 0
