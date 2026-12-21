from datetime import timedelta

from django.utils import timezone

from images.models import Image
from profiles.models import Profile


def test_update_my_profile(api, user):
    image = Image.objects.create(url="https://cdn.example.com/a.png", in_gallery=True)
    res = api.patch(
        "/profiles/me",
        {"first_name": "Alice", "bio": "Hi", "avatar_id": image.pk, "gender": "female", "birthday": "2000-01-02"},
    )
    assert res.status_code == 200, res.json()
    body = res.json()
    assert body["full_name"] == "Alice"
    assert body["avatar"]["src"] == "https://cdn.example.com/a.png"
    assert body["birthday"] == "2000-01-02"


def test_profile_pictures_must_be_gallery_or_own_images(api, other_user):
    someone_elses = Image.objects.create(url="https://cdn.example.com/b.png", uploaded_by=other_user)
    assert api.patch("/profiles/me", {"avatar_id": someone_elses.pk}).status_code == 422


def test_public_profile_hides_private_fields(api, other_api, other_user):
    Profile.objects.filter(user=other_user).update(handle="bob", birthday="1990-05-05")
    res = api.get("/profiles/bob")
    assert res.status_code == 200
    body = res.json()
    assert body["handle"] == "bob"
    assert "email" not in body and "birthday" not in body


def test_change_handle_rules(api, user, other_user):
    Profile.objects.filter(user=other_user).update(handle="taken")
    assert api.put("/profiles/me/handle", {"handle": "admin"}).status_code == 422
    assert api.put("/profiles/me/handle", {"handle": "TAKEN"}).status_code == 409
    assert api.put("/profiles/me/handle", {"handle": "bad handle!"}).status_code == 422
    res = api.put("/profiles/me/handle", {"handle": "alice.dev"})
    assert res.status_code == 200
    assert res.json()["handle"] == "alice.dev"
    # Once every 90 days.
    assert api.put("/profiles/me/handle", {"handle": "alice2"}).status_code == 409
    Profile.objects.filter(user=user).update(handle_changed_at=timezone.now() - timedelta(days=91))
    assert api.put("/profiles/me/handle", {"handle": "alice2"}).status_code == 200


def test_regular_users_can_list_and_open_profiles(api, user, make_user, anon):
    """The users page is not for admins only: any logged in user lists the users and opens their profiles."""
    assert not user.is_staff
    other = make_user()
    Profile.objects.filter(user=other).update(first_name="Nora", bio="Hello")
    res = api.get("/profiles", {"order": "newest"})
    assert res.status_code == 200, res.json()
    card = next(item for item in res.json()["items"] if item["id"] == other.pk)
    assert card["first_name"] == "Nora" and card["bio"] == "Hello"
    assert "email" not in card  # private fields stay private
    profile = api.get(f"/profiles/{card['handle']}")
    assert profile.status_code == 200, profile.json()
    assert "email" not in profile.json()
    assert anon.client.get("/api/profiles").status_code == 401


def test_profiles_search_and_pagination_limits(api, make_user):
    for i in range(3):
        Profile.objects.filter(user=make_user()).update(first_name=f"Zed{i}")
    res = api.get("/profiles", {"query": "zed", "limit": 2})
    assert res.json()["count"] == 3
    assert len(res.json()["items"]) == 2
    assert api.get("/profiles", {"limit": 500}).status_code == 422
