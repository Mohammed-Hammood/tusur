import io

from django.core.files.uploadedfile import SimpleUploadedFile
from PIL import Image as PILImage

from images.models import Image


def _png() -> bytes:
    buf = io.BytesIO()
    PILImage.new("RGB", (4, 4), "red").save(buf, format="PNG")
    return buf.getvalue()


def test_upload_image(api):
    upload = SimpleUploadedFile("a.png", _png(), content_type="image/png")
    res = api.client.post(
        "/api/images/upload", {"file": upload, "title": "Me"}, HTTP_AUTHORIZATION=f"Token {api.token}"
    )
    assert res.status_code == 201, res.json()
    assert res.json()["src"].startswith("http://testserver/media/images/")
    assert res.json()["in_gallery"] is False


def test_upload_rejects_non_images(api):
    fake = SimpleUploadedFile("evil.png", b"<?php echo 1; ?>", content_type="image/png")
    res = api.client.post("/api/images/upload", {"file": fake}, HTTP_AUTHORIZATION=f"Token {api.token}")
    assert res.status_code == 422


def test_gallery_and_image_permissions(api, other_api, anon, staff_api):
    assert anon.post("/images", {"url": "https://cdn.example.com/x.png"}).status_code == 401
    res = staff_api.post("/images", {"url": "https://cdn.example.com/x.png", "title": "X", "tags": ["a"]})
    assert res.status_code == 201
    gallery_id = res.json()["id"]
    mine = Image.objects.create(url="https://cdn.example.com/me.png", uploaded_by=api.user)

    # the gallery for everyone; my own images (not in the gallery) for me only
    assert [i["id"] for i in anon.get("/images").json()["items"]] == [gallery_id]
    assert {i["id"] for i in api.get("/images").json()["items"]} == {gallery_id, mine.pk}
    assert api.get(f"/images/{mine.pk}").json()["owner_id"] == api.user.id
    assert other_api.get(f"/images/{mine.pk}").status_code == 404

    assert api.patch(f"/images/{gallery_id}", {"title": "mine now"}).status_code == 403
    assert other_api.delete(f"/images/{mine.pk}").status_code == 403
    # users publish their own images in the gallery (and take them out)
    assert api.patch(f"/images/{mine.pk}", {"in_gallery": True}).json()["in_gallery"] is True
    assert mine.pk in [i["id"] for i in anon.get("/images").json()["items"]]
    assert api.patch(f"/images/{mine.pk}", {"title": "Avatar"}).json()["title"] == "Avatar"
    assert api.delete(f"/images/{mine.pk}").status_code == 204


def test_users_publish_images(api, anon):
    res = api.post("/images", {"url": "https://cdn.example.com/link.png", "title": "Link", "category": "nature"})
    assert res.status_code == 201 and res.json()["in_gallery"] is True

    upload = SimpleUploadedFile("p.png", _png(), content_type="image/png")
    res = api.client.post(
        "/api/images/upload",
        {"file": upload, "title": "Photo", "in_gallery": "true", "category": "nature", "tags": ["sea", "sun"]},
        HTTP_AUTHORIZATION=f"Token {api.token}",
    )
    assert res.status_code == 201, res.json()
    assert res.json()["in_gallery"] is True and sorted(t["name"] for t in res.json()["tags"]) == ["sea", "sun"]
    assert len(anon.get("/images").json()["items"]) == 2


def test_admins_change_the_link_of_an_external_image(staff_api, api):
    image_id = staff_api.post("/images", {"url": "https://cdn.example.com/a.png", "title": "A"}).json()["id"]
    changed = staff_api.patch(f"/images/{image_id}", {"url": "https://cdn.example.com/b.png"})
    assert changed.status_code == 200 and changed.json()["src"] == "https://cdn.example.com/b.png"
    assert staff_api.patch(f"/images/{image_id}", {"url": "not a url"}).status_code == 422
    assert api.patch(f"/images/{image_id}", {"url": "https://cdn.example.com/c.png"}).status_code == 403
