#!/bin/sh
set -e

# Applies the migrations that are committed in the repository. Never run `makemigrations` here:
# migrations are written in development and reviewed like code.
# --fake-initial: tables that already exist (renamed by core 0002) are not created again.
python manage.py migrate --noinput --fake-initial

exec "$@"
