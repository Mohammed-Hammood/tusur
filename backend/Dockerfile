# syntax=docker/dockerfile:1
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

RUN adduser --disabled-password --gecos "" --uid 10001 app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

# Static files (Django admin) are collected at build time and served by WhiteNoise.
RUN SECRET_KEY=build-only DEBUG=False python manage.py collectstatic --noinput \
    && mkdir -p /app/media && chown -R app:app /app/media \
    && chmod +x /app/entrypoint.sh

USER app
EXPOSE 8000

# Runs the migrations, then the command below.
ENTRYPOINT ["/app/entrypoint.sh"]
# ASGI server (Daphne).
CMD ["daphne", "--bind", "0.0.0.0", "--port", "8000", "--proxy-headers", "config.asgi:application"]
