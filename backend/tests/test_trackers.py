# [r] Do not remove the "noqa" comments in this file: they tell ruff (the linter the CI runs) that the
# flagged lines are written that way on purpose. Without them `ruff check` fails, and so does the CI.
from datetime import timedelta

from django.utils import timezone

from trackers.models import Task, TrackerShareLink


def _tracker(api, **extra) -> int:
    res = api.post("/trackers", {"title": "Learn Django", **extra})
    assert res.status_code == 201, res.json()
    return res.json()["id"]


def _task(api, tracker_id, **extra) -> dict:
    res = api.post(f"/trackers/{tracker_id}/tasks", {"title": "Read docs", **extra})
    assert res.status_code == 201, res.json()
    return res.json()


def test_trackers_belong_to_their_owner(api, other_api):
    tracker_id = _tracker(api)
    task = _task(api, tracker_id)
    assert other_api.get(f"/trackers/{tracker_id}").status_code == 404
    assert other_api.get(f"/trackers/{tracker_id}/tasks").status_code == 404
    assert other_api.patch(f"/trackers/tasks/{task['id']}", {"title": "x"}).status_code == 404
    assert other_api.post(f"/trackers/tasks/{task['id']}/start").status_code == 404
    assert other_api.delete(f"/trackers/{tracker_id}").status_code == 404
    assert other_api.get("/trackers").json()["count"] == 0


def test_one_timer_runs_at_a_time(api):
    tracker_id = _tracker(api)
    first = _task(api, tracker_id, start=True)
    assert first["is_running"]
    second = _task(api, tracker_id, start=True)
    assert second["is_running"] and second["is_current"]
    assert not Task.objects.get(pk=first["id"]).is_running
    assert api.get("/trackers/tasks/running").json()["id"] == second["id"]

    Task.objects.filter(pk=second["id"]).update(started_at=timezone.now() - timedelta(minutes=2))
    stopped = api.post(f"/trackers/tasks/{second['id']}/stop").json()
    assert not stopped["is_running"]
    assert stopped["duration_ms"] >= 120_000
    assert api.get("/trackers/tasks/running").status_code == 204


def test_statuses_never_change_by_themselves(api):
    """Selecting or starting a task changes no status: the user sets them (no automatic statuses)."""
    tracker_a = api.post("/trackers", {"title": "A", "status": "pending"}).json()
    task_a = api.post(f"/trackers/{tracker_a['id']}/tasks", {"title": "a1", "status": "pending"}).json()
    other = api.post(f"/trackers/{tracker_a['id']}/tasks", {"title": "a2", "status": "active"}).json()

    api.post(f"/trackers/tasks/{task_a['id']}/select")
    api.post(f"/trackers/tasks/{task_a['id']}/start")

    tasks = {t["id"]: t for t in api.get(f"/trackers/{tracker_a['id']}/tasks").json()["items"]}
    assert tasks[task_a["id"]]["status"] == "pending" and tasks[task_a["id"]]["is_current"]
    assert tasks[other["id"]]["status"] == "active" and not tasks[other["id"]]["is_current"]
    assert api.get(f"/trackers/{tracker_a['id']}").json()["status"] == "pending"


def test_analytics(api):
    tracker_id = _tracker(api)
    _task(api, tracker_id, duration_ms=60_000)
    _task(api, tracker_id, title="Write code", duration_ms=30_000)
    today = timezone.now().date()
    res = api.get("/trackers/analytics", {"start": str(today), "end": str(today)})
    assert res.status_code == 200, res.json()
    body = res.json()
    assert body["total_ms"] == 90_000 and body["period_ms"] == 90_000
    assert body["trackers"] == [{"tracker_id": tracker_id, "title": "Learn Django", "period_ms": 90_000}]
    old = today - timedelta(days=30)
    assert api.get("/trackers/analytics", {"start": str(old), "end": str(old)}).json()["period_ms"] == 0
    assert api.get("/trackers/analytics", {"start": str(today), "end": str(old)}).status_code == 422


def _share(api, tracker_id, **extra) -> dict:
    res = api.post(f"/trackers/{tracker_id}/share-links", extra)
    assert res.status_code == 201, res.json()
    return res.json()


def test_share_link_shows_the_whole_tracker_read_only(api, anon, user):
    tracker_id = _tracker(api)
    _task(api, tracker_id)
    archived = _task(api, tracker_id, title="Old")
    api.patch(f"/trackers/tasks/{archived['id']}", {"archived": True})
    link = _share(api, tracker_id, name="For my teacher")
    assert link["name"] == "For my teacher" and link["expires_at"] is None and link["views"] == 0

    shared = anon.get(f"/trackers/shared/{link['token']}")
    assert shared.status_code == 200
    assert len(shared.json()["tasks"]) == 2  # the archived task too
    assert shared.json()["owner"]["handle"] == user.profile.handle
    # read only: the link gives no access to the tracker's own endpoints
    assert anon.get(f"/trackers/{tracker_id}").status_code == 401


def test_several_links_each_deleted_on_its_own(api, anon):
    tracker_id = _tracker(api)
    first = _share(api, tracker_id, name="Teacher")
    second = _share(api, tracker_id, name="Mentor")
    assert first["token"] != second["token"]
    assert [link["name"] for link in api.get(f"/trackers/{tracker_id}/share-links").json()] == ["Mentor", "Teacher"]

    assert api.delete(f"/trackers/{tracker_id}/share-links/{first['id']}").status_code == 204
    assert anon.get(f"/trackers/shared/{first['token']}").status_code == 404
    assert anon.get(f"/trackers/shared/{second['token']}").status_code == 200


def test_expired_link_stops_working_and_can_be_extended(api, anon):
    tracker_id = _tracker(api)
    assert (
        api.post(
            f"/trackers/{tracker_id}/share-links", {"expires_at": (timezone.now() - timedelta(hours=1)).isoformat()}
        ).status_code
        == 422
    )
    link = _share(api, tracker_id, expires_at=(timezone.now() + timedelta(days=7)).isoformat())
    assert anon.get(f"/trackers/shared/{link['token']}").status_code == 200

    TrackerShareLink.objects.filter(pk=link["id"]).update(expires_at=timezone.now() - timedelta(seconds=1))
    assert anon.get(f"/trackers/shared/{link['token']}").status_code == 410
    assert anon.post(f"/trackers/shared/{link['token']}/viewed").status_code == 410
    assert api.get(f"/trackers/{tracker_id}/share-links").json()[0]["is_expired"]

    res = api.patch(f"/trackers/{tracker_id}/share-links/{link['id']}", {"expires_at": None})
    assert res.status_code == 200 and not res.json()["is_expired"]
    assert anon.get(f"/trackers/shared/{link['token']}").status_code == 200


def test_views_are_counted_but_not_the_owners(api, anon):
    tracker_id = _tracker(api)
    link = _share(api, tracker_id)
    assert anon.post(f"/trackers/shared/{link['token']}/viewed").status_code == 204
    anon.post(f"/trackers/shared/{link['token']}/viewed")
    api.post(f"/trackers/shared/{link['token']}/viewed")
    counted = api.get(f"/trackers/{tracker_id}/share-links").json()[0]
    assert counted["views"] == 2 and counted["last_viewed_at"] is not None


def test_only_the_owner_manages_the_links(api, other_api):
    tracker_id = _tracker(api)
    link = _share(api, tracker_id)
    assert other_api.get(f"/trackers/{tracker_id}/share-links").status_code == 404
    assert other_api.post(f"/trackers/{tracker_id}/share-links", {}).status_code == 404
    assert other_api.patch(f"/trackers/{tracker_id}/share-links/{link['id']}", {"name": "x"}).status_code == 404
    assert other_api.delete(f"/trackers/{tracker_id}/share-links/{link['id']}").status_code == 404
    assert TrackerShareLink.objects.filter(pk=link["id"]).exists()


def test_progress_and_task_titles(api):
    done = _tracker(api, status="completed")
    _tracker(api)
    _tracker(api, count_in_progress=False, status="completed")
    assert api.get("/trackers/progress").json() == {"total": 2, "completed": 1}
    _task(api, done)
    _task(api, done)
    _task(api, done, title="Another")
    assert api.get(f"/trackers/{done}/task-titles").json() == ["Another", "Read docs"]


def test_export_then_import_adds_copies(api, other_api):
    tracker = api.post("/trackers", {"title": "Learn Spanish"}).json()
    task = api.post(f"/trackers/{tracker['id']}/tasks", {"title": "Vocabulary", "duration_ms": 60_000}).json()
    api.post(f"/trackers/tasks/{task['id']}/start")

    exported = api.get("/trackers/export").json()
    assert exported["version"] == 2
    [item] = exported["trackers"]
    assert item["title"] == "Learn Spanish" and item["tasks"][0]["duration_ms"] >= 60_000

    result = other_api.post("/trackers/import", {"trackers": exported["trackers"]})
    assert result.status_code == 201 and result.json() == {"trackers": 1, "tasks": 1}
    [copy] = other_api.get("/trackers").json()["items"]
    [copied_task] = other_api.get(f"/trackers/{copy['id']}/tasks").json()["items"]
    assert copied_task["is_running"] is False and copied_task["created_at"] == item["tasks"][0]["created_at"]
    # the original stays with its owner
    assert api.get("/trackers").json()["count"] == 1


def test_import_checks_the_file(api):
    assert api.post("/trackers/import", {"trackers": []}).status_code == 422
    assert api.post("/trackers/import", {"trackers": [{"title": "x", "status": "nope"}]}).status_code == 422
    unknown_cover = api.post("/trackers/import", {"trackers": [{"title": "x", "cover_id": 999999}]})
    assert unknown_cover.status_code == 201
    assert api.get("/trackers").json()["items"][0]["cover"] is None


def test_tracker_tasks_export_and_import(api, other_api):
    source = api.post("/trackers", {"title": "Spanish"}).json()["id"]
    api.post(f"/trackers/{source}/tasks", {"title": "Verbs", "duration_ms": 30_000})
    archived = api.post(f"/trackers/{source}/tasks", {"title": "Old", "duration_ms": 1000}).json()
    api.patch(f"/trackers/tasks/{archived['id']}", {"archived": True})

    exported = api.get(f"/trackers/{source}/export").json()
    assert exported["tracker"] == "Spanish" and {t["title"] for t in exported["tasks"]} == {"Verbs", "Old"}

    target = api.post("/trackers", {"title": "Languages"}).json()["id"]
    result = api.post(f"/trackers/{target}/import", {"tasks": exported["tasks"]})
    assert result.status_code == 201 and result.json()["tasks"] == 2
    tasks = api.get(f"/trackers/{target}/tasks").json()["items"]
    assert [t["title"] for t in tasks] == ["Verbs"] and not tasks[0]["is_current"]  # the archived one stays archived

    # only the owner's trackers
    assert other_api.get(f"/trackers/{source}/export").status_code == 404
    assert other_api.post(f"/trackers/{source}/import", {"tasks": exported["tasks"]}).status_code == 404
    assert api.post(f"/trackers/{target}/import", {"tasks": []}).status_code == 422


def test_types(api):
    tracker = api.post("/trackers", {"title": "Plain"}).json()
    assert tracker["type"] == "goal"  # the default
    spanish = api.post("/trackers", {"title": "Spanish", "type": "language"}).json()
    assert spanish["type"] == "language"
    assert api.patch(f"/trackers/{spanish['id']}", {"type": "skill"}).json()["type"] == "skill"
    assert api.patch(f"/trackers/{spanish['id']}", {"title": "Español"}).json()["type"] == "skill"
    assert api.post("/trackers", {"title": "Sleep", "type": "habit"}).json()["type"] == "habit"
    assert api.post("/trackers", {"title": "Django course", "type": "course"}).json()["type"] == "course"
    assert api.post("/trackers", {"title": "x", "type": "Language"}).status_code == 422  # lowercase keys only
    assert {t["type"] for t in api.get("/trackers/export").json()["trackers"]} == {"goal", "skill", "habit", "course"}


def test_filter_by_type(api):
    for title, kind in (("Spanish", "language"), ("Arabic", "language"), ("Site", "project")):
        api.post("/trackers", {"title": title, "type": kind})
    titles = lambda **f: {t["title"] for t in api.get("/trackers", f).json()["items"]}  # noqa: E731
    assert titles(type="language") == {"Spanish", "Arabic"}
    assert titles(type="language", query="span") == {"Spanish"}
    assert titles(type="skill") == set()
    assert len(titles()) == len(titles(type="all")) == 3
    assert api.get("/trackers", {"type": "nope"}).status_code == 422
