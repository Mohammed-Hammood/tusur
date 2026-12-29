# [r] do not remove the "noqa" comments in this file: they tell ruff (the linter the CI runs) that the
# flagged lines are written that way on purpose. Without them `ruff check` fails, and so does the CI.
import os
import tempfile

os.environ.setdefault("SECRET_KEY", "test-secret-key")
os.environ.setdefault("DEBUG", "False")
os.environ.setdefault("SECURE_SSL_REDIRECT", "False")
os.environ.setdefault("REDIS_URL", "")
os.environ.setdefault("EMAIL_HOST", "")
os.environ.setdefault("RESEND_API_KEY", "")

from .settings import *  # noqa: E402,F403

DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}}
CACHES = {"default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache"}}
EMAIL_BACKEND = "django.core.mail.backends.locmem.EmailBackend"
PASSWORD_HASHERS = ["django.contrib.auth.hashers.MD5PasswordHasher"]
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"},
}
MEDIA_ROOT = tempfile.mkdtemp(prefix="wot-test-media-")
STATIC_ROOT = tempfile.mkdtemp(prefix="wot-test-static-")
CORS_ALLOWED_ORIGINS = ["http://testserver", "http://localhost:3000"]

# [r] whatever the local .env says, the tests run the same way
DEBUG = False
ALLOWED_HOSTS = ["*"]
SECURE_SSL_REDIRECT = False
REST_FRAMEWORK = {**REST_FRAMEWORK, "NUM_PROXIES": None}  # noqa: F405
