"""Comments on articles: replies (one level), likes, who may change what."""

from profiles.models import Profile

ARTICLE = {"title": "Hello", "summary": "S", "content": "C", "category": "computer_science", "is_public": True}


def _article(api, **extra) -> int:
    res = api.post("/articles", {**ARTICLE, **extra})
    assert res.status_code == 201, res.json()
    return res.json()["id"]


def test_comments_and_replies(anon, api, other_api, user, other_user):
    Profile.objects.filter(user=user).update(handle="alice")
    Profile.objects.filter(user=other_user).update(handle="bob")
    article_id = _article(api)
    assert anon.post(f"/articles/{article_id}/comments", {"body": "Hi"}).status_code == 401

    comment = api.post(f"/articles/{article_id}/comments", {"body": "  First!  "}).json()
    assert comment["body"] == "First!" and comment["author"]["handle"] == "alice" and comment["replies"] == []
    reply = other_api.post(f"/articles/{article_id}/comments", {"body": "Welcome", "parent_id": comment["id"]}).json()
    assert reply["parent_id"] == comment["id"] and reply["reply_to"]["handle"] == "alice"
    answer = api.post(f"/articles/{article_id}/comments", {"body": "Thanks", "parent_id": reply["id"]}).json()
    assert answer["parent_id"] == comment["id"] and answer["reply_to"]["handle"] == "bob"

    page = anon.get(f"/articles/{article_id}/comments").json()
    assert page["count"] == 1
    assert [r["body"] for r in page["items"][0]["replies"]] == ["Welcome", "Thanks"]



def test_only_the_author_edits_and_admins_also_delete(api, other_api, staff_api):
    article_id = _article(api)
    comment_id = api.post(f"/articles/{article_id}/comments", {"body": "Mine"}).json()["id"]
    reply_id = other_api.post(f"/articles/{article_id}/comments", {"body": "R", "parent_id": comment_id}).json()["id"]
    assert other_api.patch(f"/articles/comments/{comment_id}", {"body": "x"}).status_code == 403
    assert api.patch(f"/articles/comments/{comment_id}", {"body": "Edited"}).json()["body"] == "Edited"
    assert other_api.delete(f"/articles/comments/{comment_id}").status_code == 403
    assert staff_api.delete(f"/articles/comments/{reply_id}").status_code == 204
    other_api.post(f"/articles/{article_id}/comments", {"body": "R2", "parent_id": comment_id})
    assert api.delete(f"/articles/comments/{comment_id}").status_code == 204
    assert api.get(f"/articles/{article_id}/comments").json()["count"] == 0

