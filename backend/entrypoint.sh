#!/bin/sh
set -e

# Applies the migrations that are committed in the repository. Never run `makemigrations` here:
# migrations are written in development and reviewed like code.
python manage.py migrate --noinput

exec "$@"
