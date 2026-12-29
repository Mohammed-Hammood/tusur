#!/bin/sh
# Runs the API locally for development, whatever backend/.env says:
# SQLite (backend/db.sqlite3), DEBUG on, emails in the console, cache in memory (no Redis needed).
# Served on http://127.0.0.1:8000 (Daphne through `runserver`, as in production).
set -e
cd "$(dirname "$0")"

export DEBUG=True
export DATABASE_URL="sqlite:///$(pwd)/db.sqlite3"
export REDIS_URL=""
export EMAIL_HOST=""
export ALLOWED_HOSTS="localhost,127.0.0.1"
export API_ORIGIN="http://127.0.0.1:8000"
export FRONTEND_URL="http://localhost:3000"
export CORS_ALLOWED_ORIGINS="http://localhost:3000,http://127.0.0.1:3000,https://tusur.worldoftechnology.net"
export ADMIN_URL="admin/"
export NUM_PROXIES=0

.venv/bin/python manage.py migrate --noinput --fake-initial
exec .venv/bin/python manage.py runserver 127.0.0.1:8000
