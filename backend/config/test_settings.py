from .settings import *


# Isolated database for automated testing

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": ":memory:",
    }
}


# Isolated file storage for automated testing

STORAGES = {
    "default": {
        "BACKEND": (
            "django.core.files.storage.InMemoryStorage"
        ),
    },

    "staticfiles": {
        "BACKEND": (
            "django.contrib.staticfiles.storage.StaticFilesStorage"
        ),
    },
}
