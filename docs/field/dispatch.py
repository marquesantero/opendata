"""Giro: a durable event log, two consumers, a small DAG and a restricted reader."""
import argparse
import csv
import sqlite3
from graphlib import TopologicalSorter
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DB = ROOT / "dispatch.sqlite"


def setup(db):
    db.executescript("""
        CREATE TABLE IF NOT EXISTS stream(
          seq INTEGER PRIMARY KEY, trip TEXT, version INTEGER, state TEXT, cents INTEGER);
        CREATE TABLE IF NOT EXISTS offsets(reader TEXT PRIMARY KEY, pos INTEGER);
        CREATE TABLE IF NOT EXISTS ledger(
          trip TEXT, version INTEGER, state TEXT, cents INTEGER, PRIMARY KEY(trip,version));
        CREATE TABLE IF NOT EXISTS release(id INTEGER PRIMARY KEY CHECK(id=1), cents INTEGER);
        CREATE VIEW IF NOT EXISTS public_total AS SELECT cents FROM release;
    """)


def ingest(db):
    with (ROOT / "trips.csv").open(encoding="utf-8", newline="") as source, db:
        for trip, version, state, cents in list(csv.reader(source))[1:]:
            if not trip or int(version) < 1 or state not in ("CLOSED", "VOID") or int(cents) < 0:
                raise ValueError("invalid event")
            db.execute("INSERT INTO stream VALUES(NULL,?,?,?,?)", (trip, int(version), state, int(cents)))
    print("stream", db.execute("SELECT count(*) FROM stream").fetchone()[0])


def consume(db, reader, crash=False):
    pos = db.execute("SELECT pos FROM offsets WHERE reader=?", (reader,)).fetchone()
    pending = db.execute("SELECT * FROM stream WHERE seq>? ORDER BY seq", (pos[0] if pos else 0,)).fetchall()
    for seq, trip, version, state, cents in pending:
        if reader == "settlement":
            with db:
                prior = db.execute("SELECT state,cents FROM ledger WHERE trip=? AND version=?",
                                   (trip, version)).fetchone()
                if prior and prior != (state, cents):
                    raise ValueError(f"conflict at offset {seq}")
                db.execute("INSERT OR IGNORE INTO ledger VALUES(?,?,?,?)", (trip, version, state, cents))
            if crash:
                raise ValueError(f"committed before ack at offset {seq}")
        # This second commit makes the crash gap observable.
        with db:
            db.execute("INSERT OR REPLACE INTO offsets VALUES(?,?)", (reader, seq))
    print(reader, "delivered", len(pending))


def publish(db):
    with (ROOT / "bank.csv").open(encoding="utf-8", newline="") as source:
        expected = sorted((row["trip"], int(row["cents"])) for row in csv.DictReader(source))
    actual = db.execute("""
        SELECT trip,cents FROM ledger AS a WHERE state='CLOSED' AND
        version=(SELECT max(version) FROM ledger WHERE trip=a.trip) ORDER BY trip
    """).fetchall()
    if not actual or actual != expected:
        raise ValueError("bank mismatch")
    with db:
        db.execute("INSERT OR REPLACE INTO release VALUES(1,?)", (sum(c for _, c in actual),))
    print("published", sum(c for _, c in actual))


def run(db, crash):
    graph = {"audit": (), "settlement": (), "publish": ("audit", "settlement")}
    for task in TopologicalSorter(graph).static_order():
        print("start", task)
        if task == "publish":
            publish(db)
        else:
            consume(db, task, crash)


def reader():
    # This policy protects one connection only. A file owner can open another connection.
    db = sqlite3.connect(DB.as_uri() + "?mode=ro", uri=True)
    def policy(op, table, column, schema, source):
        if op == sqlite3.SQLITE_SELECT:
            return sqlite3.SQLITE_OK
        if op == sqlite3.SQLITE_READ and column == "cents" and schema == "main":
            if table == "public_total" or (table == "release" and source == "public_total"):
                return sqlite3.SQLITE_OK
        return sqlite3.SQLITE_DENY
    db.set_authorizer(policy)
    return db


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=["load", "run", "crash", "status", "read"])
    action = parser.parse_args().action
    if action == "read":
        db = reader()
        print("public_total", db.execute("SELECT cents FROM public_total").fetchall())
        for table in ("ledger", "release"):
            try:
                db.execute("SELECT cents FROM " + table)
            except sqlite3.DatabaseError as error:
                if error.sqlite_errorcode != sqlite3.SQLITE_AUTH:
                    raise
                print("denied", table)
            else:
                raise AssertionError("unexpected permission")
        db.close()
        return
    db = sqlite3.connect(DB)
    try:
        setup(db)
        if action == "load":
            ingest(db)
        elif action == "status":
            print("offsets", db.execute("SELECT * FROM offsets ORDER BY reader").fetchall())
            print("versions", db.execute("SELECT count(*) FROM ledger").fetchone()[0])
            print("published", db.execute("SELECT cents FROM release").fetchall())
        else:
            run(db, action == "crash")
    except ValueError as error:
        raise SystemExit("STOP: " + str(error)) from error
    finally:
        db.close()


if __name__ == "__main__":
    main()
