"""Giro and Porto on a single machine, using Python's built-in SQLite."""
import argparse
import csv
from contextlib import closing
from pathlib import Path
import sqlite3

from warehouse import apply_rows, run

HERE = Path(__file__).resolve().parent


def read(path):
    with path.open(encoding="utf-8-sig", newline="") as source:
        return list(csv.DictReader(source))


def statement(path):
    bank = {}
    for row in read(path):
        trip, cents = row["trip"], int(row["cents"])
        if not trip or trip in bank or cents < 0:
            raise ValueError("invalid bank entry")
        bank[trip] = cents
    if not bank:
        raise ValueError("empty bank statement")
    return bank


def compare(db, bank):
    actual = dict(db.execute("SELECT trip,cents FROM current_trips WHERE state='CLOSED'"))
    return sorted(k for k in actual.keys() | bank.keys() if actual.get(k) != bank.get(k))


def practice(folder, mismatch=False):
    trips = folder / "trips.csv"
    bank = statement(folder / ("light/mismatch.csv" if mismatch else "bank.csv"))
    with closing(sqlite3.connect(":memory:")) as db:
        try:
            run(db, trips, fail=True)
        except InterruptedError:
            print("GIRO rollback", db.execute("SELECT COUNT(*) FROM events").fetchone()[0])
        else:
            raise ValueError("no trip events")
        first = run(db, trips)
        replay = run(db, trips)
        print("GIRO inserted", first["inserted"], "replay", replay["inserted"])
        blocked = compare(db, bank)
        print("GIRO cents", first["active_cents"], "bank", sum(bank.values()),
              "hold" if blocked else "publish", *blocked)

    # Simulate two input partitions. A checkpoint stores the next unread
    # offset. Re-reading the same snapshot must leave the checkpoint unchanged.
    with closing(sqlite3.connect(":memory:")) as db:
        streams = [[], []]
        cursor = [0, 0]
        for cycle, path in enumerate([trips, None, folder / "porto/corrections.csv"], 1):
            if path:
                for row in read(path):
                    streams[int(row["trip"] == "B8")].append(row)
            pending = [row for p, stream in enumerate(streams) for row in stream[cursor[p]:]]
            result = apply_rows(db, ((r["trip"], r["version"], r["state"], r["cents"])
                                     for r in pending))
            cursor = [len(stream) for stream in streams]
            print("PORTO", cycle, "events", len(pending), "next", *cursor,
                  "cents", result["active_cents"])
        print("PORTO original-bank differences", *compare(db, bank))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--mismatch", action="store_true", help="use the second statement")
    practice(HERE, parser.parse_args().mismatch)
