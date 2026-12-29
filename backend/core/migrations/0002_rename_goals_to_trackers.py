"""
[r] The app "trackers" was first called "goals", and its tables kept the old name. This renames them with their data:
goals_tracker -> trackers_tracker, goals_task -> trackers_task, goals_trackersharelink -> trackers_trackersharelink.

It is in `core` because it has to run before the first migration of `trackers`, which would otherwise create new,
empty tables. After it `migrate --fake-initial` sees that the tables exist and only records that migration.
On a new database there is nothing to rename, and it does nothing.
"""

from django.db import migrations

TABLES = ["tracker", "task", "trackersharelink"]
OLD_INDEX = "goals_task_tracker_e5304d_idx"
NEW_INDEX = "trackers_ta_tracker_631db8_idx"


def _new_name(name: str) -> str:
    return NEW_INDEX if name == OLD_INDEX else name.replace("goals_", "trackers_")[:63]


def _rename_postgres_names(cursor, quote) -> None:
    # [r] the constraints first: renaming a primary key or a unique constraint also renames its index
    tables = [f"trackers_{table}" for table in TABLES]
    cursor.execute(
        "SELECT c.conrelid::regclass::text, c.conname FROM pg_constraint c JOIN pg_class t ON t.oid = c.conrelid "
        "WHERE t.relname = ANY(%s) AND t.relnamespace = current_schema()::regnamespace AND c.conname LIKE 'goals\\_%%'",
        [tables],
    )
    for table, name in cursor.fetchall():
        cursor.execute(f"ALTER TABLE {table} RENAME CONSTRAINT {quote(name)} TO {quote(_new_name(name))}")
    cursor.execute(
        "SELECT relkind::text, relname FROM pg_class "
        "WHERE relnamespace = current_schema()::regnamespace AND relkind IN ('i', 'S') AND relname LIKE 'goals\\_%%'"
    )
    for kind, name in cursor.fetchall():
        what = "INDEX" if kind == "i" else "SEQUENCE"
        cursor.execute(f"ALTER {what} {quote(name)} RENAME TO {quote(_new_name(name))}")


def rename(apps, schema_editor) -> None:
    connection = schema_editor.connection
    quote = connection.ops.quote_name
    with connection.cursor() as cursor:
        existing = set(connection.introspection.table_names(cursor))
        for table in TABLES:
            if f"goals_{table}" in existing:
                cursor.execute(f"ALTER TABLE {quote(f'goals_{table}')} RENAME TO {quote(f'trackers_{table}')}")
            elif f"trackers_{table}" not in existing:
                return  # [r] a new database
        if connection.vendor == "postgresql":
            _rename_postgres_names(cursor, quote)
        else:
            cursor.execute(f"DROP INDEX IF EXISTS {quote(OLD_INDEX)}")
            cursor.execute(f"CREATE INDEX IF NOT EXISTS {quote(NEW_INDEX)} ON {quote('trackers_task')} (tracker_id, archived)")
        # [r] what the admin's history and the permissions point to
        if "django_content_type" in existing:
            cursor.execute("UPDATE django_content_type SET app_label = 'trackers' WHERE app_label = 'goals'")
        cursor.execute("DELETE FROM django_migrations WHERE app = 'goals'")


class Migration(migrations.Migration):

    dependencies = [
        ("core", "0001_initial"),
    ]

    run_before = [
        ("trackers", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(rename, migrations.RunPython.noop),
    ]
