"""A local ingestion job with a durable checkpoint and a deliberate interruption."""
import csv
import json
import sqlite3
import sys
from pathlib import Path


def run(connection, path, fail=False):
    with Path(path).open(encoding="utf-8-sig", newline="") as source:
        rows = csv.reader(source)
        if next(rows, []) != ["trip", "version", "state", "cents"]:
            raise ValueError("header")
        return apply_rows(connection, rows, fail)


def apply_rows(db, rows, fail=False):
    db.executescript("""
    CREATE TABLE IF NOT EXISTS events (
        trip TEXT, version INTEGER, state TEXT, cents INTEGER,
        PRIMARY KEY(trip, version)
    );
    CREATE VIEW IF NOT EXISTS current_trips AS
      SELECT trip, state, cents FROM (
        SELECT *, ROW_NUMBER() OVER(PARTITION BY trip ORDER BY version DESC) AS position
        FROM events
      ) WHERE position = 1;
    """)
    inserted = 0
    with db:
        for key, v, state, cents in rows:
            v, cents = int(v), int(cents)
            if not key or state not in ("CLOSED", "VOID") or cents < 0 or v < 1:
                raise ValueError("contract")
            old = db.execute("SELECT state, cents FROM events WHERE trip=? AND version=?", (key, v)).fetchone()
            if old is None:
                db.execute("INSERT INTO events VALUES(?,?,?,?)", (key, v, state, cents))
                inserted += 1
                if fail:
                    raise InterruptedError("rollback")
            elif old != (state, cents):
                raise ValueError("conflict")
    total = db.execute("SELECT COALESCE(SUM(cents),0) FROM current_trips WHERE state='CLOSED'").fetchone()[0]
    return dict(inserted=inserted, active_cents=total)


if __name__ == "__main__":
    with sqlite3.connect("trips.sqlite") as connection:
        try:
            print(json.dumps(run(connection, "trips.csv", "--fail" in sys.argv)))
        except InterruptedError:
            print("ROLLED BACK", connection.execute("SELECT COUNT(*) FROM events").fetchone()[0])
            raise SystemExit(1)
