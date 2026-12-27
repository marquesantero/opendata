"""P11 · Atomic event application, rollback and restore using disposable SQLite files."""
import argparse
import json
import sqlite3
from pathlib import Path
from tempfile import TemporaryDirectory


def balance(db):
    return db.execute("SELECT COALESCE(SUM(amount),0) FROM current_state WHERE op='UPSERT'").fetchone()[0]


def apply(db, event, seq, fail=False):
    key = event["id"]
    version = event["version"]
    content = (event["op"], event.get("amount"), event["event_time"])
    with db:
        old = db.execute("SELECT version, op, amount, created FROM current_state WHERE id=?", (key,)).fetchone()
        if not old or old[0] < version:
            db.execute("INSERT OR REPLACE INTO current_state VALUES (?,?,?,?,?)",
                       (key, version, *content))
            result = "deleted" if content[0] == "DELETE" else "applied"
        elif old[0] > version:
            result = "stale"
        elif old[1:] == content:
            result = "duplicate"
        else:
            db.execute("INSERT OR IGNORE INTO conflicts VALUES (?,?)", (seq, json.dumps(event)))
            result = "conflict"
        if fail:
            raise RuntimeError("simulated interruption before checkpoint")
        db.execute("UPDATE progress SET position=MAX(position,?)", (seq,))
    return result


def drill(crash):
    events = [json.loads(line) for line in Path("events.jsonl").read_text().splitlines()]
    with TemporaryDirectory() as folder:
        primary = sqlite3.connect(Path(folder) / "live.db")
        backup = sqlite3.connect(Path(folder) / "copy.db")
        restored = sqlite3.connect(Path(folder) / "restored.db")
        try:
            primary.executescript("""
              CREATE TABLE current_state(id TEXT PRIMARY KEY,version INT,op TEXT,amount INT,created TEXT);
              CREATE TABLE conflicts(seq INTEGER PRIMARY KEY,event TEXT);
              CREATE TABLE progress(position INT);
              INSERT INTO progress VALUES(0);
            """)
            for seq, event in enumerate(events[:3], 1):
                apply(primary, event, seq)
            primary.backup(backup)
            totals = [balance(primary)]
            for seq, event in enumerate(events[3:], 4):
                snapshot = list(primary.iterdump())
                try:
                    apply(primary, event, seq, fail=seq == crash)
                except RuntimeError:
                    assert snapshot == list(primary.iterdump()), "partial transaction"
                    print(f"Rollback before checkpoint {seq} OK")
                    break
            backup.backup(restored)
            position = restored.execute("SELECT position FROM progress").fetchone()[0]
            assert position == 3 and balance(restored) == 200
            for start in (position, 0):
                for seq, event in enumerate(events[start:], start + 1):
                    print(seq, event["id"], apply(restored, event, seq))
                totals.append(balance(restored))
            assert restored.execute("SELECT op FROM current_state WHERE id='E01'").fetchone() == ("DELETE",)
            assert restored.execute("SELECT seq FROM conflicts").fetchall() == [(7,)]
            fix = {"id": "E02", "op": "UPSERT", "version": 3, "amount": 95, "event_time": "10:31"}
            apply(restored, fix, 9)
            totals.append(balance(restored))
            assert totals == [200, 140, 140, 145]
            print("Balances in whole currency units", totals)
            return totals
        finally:
            primary.close()
            backup.close()
            restored.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--crash", type=int, choices=range(4, 9), default=5)
    if not __debug__:
        raise SystemExit("Enable assertions by running without -O")
    drill(parser.parse_args().crash)
