# World of Technology API

Django 5.2 LTS + Django REST Framework (served by Daphne). A rewrite of the old backend (same folder, new code:
the old version is in the git history).

## Run it locally

```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements-dev.txt
echo "DEBUG=True" >> .env             # dev (no other settings): SQLite, in-memory cache, console emails
.venv/bin/python manage.py migrate --fake-initial
.venv/bin/python manage.py createsuperuser
.venv/bin/python manage.py runserver   # HTTP (Daphne)
```

- Interactive docs: http://127.0.0.1:8000/api/docs (only with `DEBUG=True`)
- OpenAPI schema: `/api/openapi.json`, so the frontend types can be generated
  (`npx openapi-typescript http://127.0.0.1:8000/api/openapi.json -o src/shared/types/api.ts`)
- Admin: `/admin/` (set `ADMIN_URL` to something else in production)

With Docker (Postgres + Redis): `cp backend/.env.example backend/.env`, edit it, then `docker compose up --build`
from the repository root.

## Tests and lint

```bash
.venv/bin/pytest
.venv/bin/ruff check . && .venv/bin/ruff format --check .
```

## Conventions

- **Auth:** `POST /api/accounts/login` returns a `token`. Send `Authorization: Token <token>` (or `Bearer`).
  Tokens are stored hashed and expire after `AUTH_TOKEN_TTL_DAYS` without use. Every endpoint needs a token
  unless its view says otherwise: views extend `core.views.ApiView` and set `permissions = {"GET": PUBLIC,
  "POST": STAFF}` per method (the default is a logged in user). A wrong or expired token on a public endpoint
  counts as anonymous.
- **Errors:** real HTTP statuses with `{"detail": "..."}` (raise `core.exceptions.ApiError(409, "...")`).
  Validation errors (body, query parameters, model and password validation) are `422` with a list:
  `{"detail": [{"loc": ["field"], "msg": "..."}]}` (see `core/exceptions.py`).
- **Validation:** every input goes through a serializer: `body(request, XSerializer)` for the body
  (`partial=True` for PATCH: only the fields that were sent), `query(request, XFilterSerializer)` for the
  query parameters. Responses are built with output serializers (`out(XSerializer, obj, request)`).
- **Lists:** `?page=1&limit=20` (limit 1-100) → `{"items": [...], "count": <total>}` (`core.pagination.paginated`).
- **Changes:** `PATCH` sends only the fields to change; the response is the updated object (not the whole list).
- **Rate limits:** 300/min per user (or per IP when anonymous) by default; stricter ones per method with
  `throttles = {"POST": limit("auth", "10/min", "100/day")}` (`core/throttles.py`). Behind a proxy, set `NUM_PROXIES`.
- **URLs:** no trailing slash (`/api/articles/12`). Each app has a `urls.py` included under `api/<app>`.

## Apps

| App | What |
|---|---|
| `core` | Token auth, permissions, error format, pagination, rate limits, OpenAPI, tags, categories/languages, safe Markdown |
| `accounts` | Email login, register, logout (one device / all), password reset codes, change email/password, delete account |
| `profiles` | Profile (handle, names, avatar/cover, bio), the users list and search |
| `images` | Gallery: any logged in user publishes images (upload, validated, max size; or a link) and edits / deletes their own, admins moderate every image; tags, categories, search |
| `articles` | Markdown articles (sanitized HTML) written by any logged in user (the author edits / deletes them; admins moderate every article), drafts for their author (`?mine=true`: my articles), filters, 1-5 ratings, comments with one level of replies and likes (`/api/articles/<id>/comments`, `/api/articles/comments/<id>[/like]`), their own 52 categories (`articles/choices.py`, same as the frontend `ArticleCategories`) |
| `trackers` | Trackers (of a type: subject, goal, language, skill, work, project, habit, course), tasks with a timer (one running at a time), analytics, secret share links |
| `notifications` | Notifications of a user: comments on their articles, replies to and likes of their comments, ratings of their articles (never for their own actions); read / unread, delete, load older; the unread count is pushed through a websocket |

## Old → new endpoints (for the frontend)

| Old API | New API |
|---|---|
| `POST accounts/login`, `accounts/register` | `POST /api/accounts/login`, `/api/accounts/register` → `{token, profile}` |
| `GET accounts/auth`, `profiles/get_profile` | `GET /api/profiles/me` |
| `PUT profiles/profile/{general,settings,image,background_image,edit_mode}` | `PATCH /api/profiles/me` (`avatar_id`, `cover_id`, `settings`, …) |
| `PUT profiles/profile/domain` | `PUT /api/profiles/me/handle` |
| `PUT accounts/password-reset` (change password) | `PUT /api/accounts/password` |
| `PUT accounts/email` | `PUT /api/accounts/email` (needs the password) |
| `DELETE accounts/account-delete` | `POST /api/accounts/delete-account` (needs the password) |
| `GET profiles/profiles-list`, `profiles/public-profile/<domain>` | `GET /api/profiles`, `GET /api/profiles/<handle>` |
| `GET articles/list`, `articles/list_admin`, `articles/article/<id>` | `GET /api/articles`, `GET /api/articles/<id>` (admins see drafts) |
| `POST/PUT articles/list_admin` | `POST /api/articles`, `PATCH /api/articles/<id>` |
| `articles/feedback` | `PUT /api/articles/<id>/rating` |
| `goals/goals` | `/api/trackers`, `/api/trackers/<id>` |
| `goals/tasks/<goal_id>` | `/api/trackers/<id>/tasks`, `/api/trackers/tasks/<task_id>` (+ `/start`, `/stop`, `/select`) |
| `goals/tasks/analytics` | `GET /api/trackers/analytics?start=&end=&tracker_id=` |
| `goals/token=<token>` | `GET /api/trackers/shared/<token>` (links: `GET`/`POST /api/trackers/<id>/share-links`, `PATCH`/`DELETE /api/trackers/<id>/share-links/<link_id>`) |
| `images/`, `images/add`, `images/update/<id>` | `GET`/`POST /api/images`, `PATCH /api/images/<id>`, `POST /api/images/upload` |

Each app has `models.py`, `serializers.py` (input and output), `views.py`, `urls.py`, and `services.py` when
there is logic shared by several views.

Field names follow one style: `created_at` / `updated_at` (instead of `timestamp` / `update`), `handle`
(instead of `domain`), `avatar` / `cover` (instead of `image` / `background_image`), lowercase tracker statuses (`active`, `pending`, `completed`, `closed`) and language codes
(`en`, `ar`, `fa`, `es`, `ru`).

Removed on purpose: movies (the frontend calls a public movies API), the currency and typing-test endpoints
(served by Next.js routes now), and the database dump helpers (`config/copying.py`, `config/pasting.py`).
