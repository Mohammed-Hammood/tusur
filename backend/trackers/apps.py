from django.apps import AppConfig


class TrackersConfig(AppConfig):
    name = "trackers"
    # The app was called "goals": the label stays, so the tables and the migrations already applied stay valid.
    label = "goals"
    verbose_name = "Trackers"
