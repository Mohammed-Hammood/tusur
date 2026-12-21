from django.db import models


class TimeStampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class Tag(models.Model):
    name = models.CharField(max_length=100, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self) -> str:
        return self.name

    @classmethod
    def from_names(cls, names: list[str]) -> list["Tag"]:
        """The tags with these names, created when missing (blank and repeated names are dropped)."""
        clean = list(dict.fromkeys(n.strip() for n in names if n and n.strip()))
        return [cls.objects.get_or_create(name=name)[0] for name in clean]
