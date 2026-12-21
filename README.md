# World Of Technology — course project

A web platform for publishing educational articles and images, with a tracker for learning progress.
Course project for «Разработка приложений» (TUSUR).

- **Live:** https://tusur.worldoftechnology.net
- **Based on:** [World Of Technology](https://www.worldoftechnology.net), the main project this one was taken from

## Features

- Accounts and profiles
- Articles (with comments and ratings)
- Images
- Progress tracker (trackers, tasks with a timer, analytics)
- Real-time notifications
- Themes, settings and 5 languages (en, ar, fa, es, ru)

## Technologies

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS, TanStack Query, Zustand, i18next, Chart.js
- **Backend:** Python, Django, Django REST Framework, Django Channels (websockets)
- **Data:** PostgreSQL, Redis
- **Deployment:** Docker Compose, Caddy (HTTPS), GitHub Actions, timeweb.cloud

## Run locally

```sh
docker compose up --build
```

Then open http://localhost:8080. See `backend/README.md`, `frontend/README.md` and `deploy/README.md` for details.
