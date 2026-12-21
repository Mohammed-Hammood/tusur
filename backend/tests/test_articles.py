from articles.models import Article

ARTICLE = {
    "title": "Hello world",
    "summary": "A summary",
    "content": "# Title\n\n<script>alert(1)</script>\n\n[x](javascript:alert(1)) **bold**",
    "category": "computer_science",
    "language": "en",
    "tags": ["python", "django", "python"],
    "is_public": True,
}


def test_any_user_can_publish_articles(anon, api, user):
    assert anon.post("/articles", ARTICLE).status_code == 401
    res = api.post("/articles", ARTICLE)
    assert res.status_code == 201, res.json()
    body = res.json()
    assert sorted(t["name"] for t in body["tags"]) == ["django", "python"]
    assert body["slug"] == "hello-world"
    assert body["author"]["id"] == user.id and body["author_id"] == user.id
    assert anon.get("/articles").json()["count"] == 1


def test_authors_manage_their_own_articles(api, other_api, staff_api):
    article_id = api.post("/articles", ARTICLE).json()["id"]
    assert other_api.patch(f"/articles/{article_id}", {"title": "Mine now"}).status_code == 403
    assert other_api.delete(f"/articles/{article_id}").status_code == 403
    assert api.patch(f"/articles/{article_id}", {"title": "Better title"}).json()["title"] == "Better title"
    # admins moderate any article
    assert staff_api.patch(f"/articles/{article_id}", {"is_public": False}).status_code == 200
    assert api.delete(f"/articles/{article_id}").status_code == 204
    assert not Article.objects.filter(pk=article_id).exists()


def test_drafts_are_for_their_author_and_admins(anon, api, other_api, staff_api):
    draft_id = api.post("/articles", {**ARTICLE, "is_public": False}).json()["id"]
    assert anon.get("/articles").json()["count"] == 0
    assert anon.get(f"/articles/{draft_id}").status_code == 404
    assert other_api.get(f"/articles/{draft_id}").status_code == 404
    assert other_api.patch(f"/articles/{draft_id}", {"title": "x"}).status_code == 404
    assert api.get(f"/articles/{draft_id}").status_code == 200
    assert staff_api.get("/articles").json()["count"] == 1
    # "mine": only my articles, drafts too
    other_api.post("/articles", {**ARTICLE, "title": "Other"})
    assert [a["id"] for a in api.get("/articles", {"mine": True}).json()["items"]] == [draft_id]
    assert anon.get("/articles", {"mine": True}).status_code == 401


def test_markdown_is_rendered_and_sanitized(staff_api):
    html = staff_api.post("/articles", ARTICLE).json()["content_html"]
    assert "<strong>bold</strong>" in html
    assert "<script" not in html
    assert "javascript:" not in html


def test_list_filters(anon, staff_api):
    staff_api.post("/articles", ARTICLE)
    staff_api.post(
        "/articles", {**ARTICLE, "title": "Ruby", "category": "medicine", "language": "ar", "tags": ["ruby"]}
    )
    assert anon.get("/articles", {"category": "medicine"}).json()["count"] == 1
    assert anon.get("/articles", {"language": "ar"}).json()["count"] == 1
    assert anon.get("/articles", {"tag": "python"}).json()["count"] == 1
    assert anon.get("/articles", {"query": "ruby"}).json()["count"] == 1
    assert anon.get("/articles", {"category": "not-a-category"}).status_code == 422
    # the categories of the shared list (images) are not article categories
    assert anon.get("/articles", {"category": "programming"}).status_code == 422
    assert anon.get("/articles", {"category": "all"}).json()["count"] == 2
    assert anon.get("/articles", {"page": "abc"}).status_code == 422


def test_only_article_categories_are_accepted(staff_api):
    from articles.choices import ARTICLE_CATEGORY_VALUES

    assert len(ARTICLE_CATEGORY_VALUES) == 52
    for category in ("programming", "other", "all", "", "Computer Science"):
        assert staff_api.post("/articles", {**ARTICLE, "category": category}).status_code == 422, category
    # the category is required: there is no default any more
    assert staff_api.post("/articles", {k: v for k, v in ARTICLE.items() if k != "category"}).status_code == 422
    article_id = staff_api.post("/articles", {**ARTICLE, "category": "veterinary_science"}).json()["id"]
    assert staff_api.patch(f"/articles/{article_id}", {"category": "programming"}).status_code == 422
    res = staff_api.patch(f"/articles/{article_id}", {"category": "urban_planning"})
    assert res.status_code == 200
    assert res.json()["category"] == "urban_planning"


def test_update_article(staff_api):
    article_id = staff_api.post("/articles", ARTICLE).json()["id"]
    res = staff_api.patch(f"/articles/{article_id}", {"content": "*new*", "tags": ["one"]})
    assert res.status_code == 200
    assert "<em>new</em>" in res.json()["content_html"]
    assert [t["name"] for t in res.json()["tags"]] == ["one"]
    assert res.json()["title"] == "Hello world"


def test_ratings(api, other_api, staff_api):
    article_id = staff_api.post("/articles", ARTICLE).json()["id"]
    assert api.put(f"/articles/{article_id}/rating", {"rating": 6}).status_code == 422
    assert api.put(f"/articles/{article_id}/rating", {"rating": 5}).json()["article_rating"] == 5
    other_api.put(f"/articles/{article_id}/rating", {"rating": 2})
    res = api.put(f"/articles/{article_id}/rating", {"rating": 4})
    assert res.json() == {"rating": 4, "article_rating": 3.0, "article_ratings_count": 2}

    listed = api.get("/articles", {"order": "rating"}).json()["items"][0]
    assert listed["rating"] == 3.0 and listed["ratings_count"] == 2
    assert Article.objects.with_rating().search("hello").get().ratings_count == 2


def test_articles_of_one_author(anon, api, other_api, user):
    from profiles.models import Profile

    Profile.objects.filter(user=user).update(handle="alice")
    api.post("/articles", ARTICLE)
    draft_id = api.post("/articles", {**ARTICLE, "title": "Draft", "is_public": False}).json()["id"]
    other_api.post("/articles", {**ARTICLE, "title": "Not hers"})
    # everybody sees her public articles; only she also sees her drafts
    assert [a["title"] for a in anon.get("/articles", {"author": "alice"}).json()["items"]] == ["Hello world"]
    assert draft_id in [a["id"] for a in api.get("/articles", {"author": "ALICE"}).json()["items"]]
    assert anon.get("/articles", {"author": "nobody"}).json()["count"] == 0


def test_raters_only_for_the_author(anon, api, other_api, staff_api, make_user):
    from profiles.models import Profile
    from tests.conftest import Api

    article = api.post(
        "/articles", {"title": "T", "summary": "S", "content": "C", "category": "computer_science", "is_public": True}
    ).json()
    carol = make_user("carol@example.com")
    Profile.objects.filter(user=carol).update(handle="carol")
    other_api.put(f"/articles/{article['id']}/rating", {"rating": 2})
    Api(carol).put(f"/articles/{article['id']}/rating", {"rating": 5})

    url = f"/articles/{article['id']}/ratings"
    assert anon.get(url).status_code == 401
    assert other_api.get(url).status_code == 403
    page = api.get(url).json()
    assert page["count"] == 2 and page["average"] == 3.5
    assert [(r["user"]["handle"], r["rating"]) for r in page["items"]][0] == ("carol", 5)
    assert staff_api.get(url).status_code == 200
    assert api.get(url, {"limit": 1}).json()["items"][0]["user"]["handle"] == "carol"
