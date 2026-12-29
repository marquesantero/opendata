"""D11 · D12 · single local writer / um escritor local."""
import argparse
import csv
from datetime import date
import json
from pathlib import Path
import sqlite3
from uuid import uuid4

import pyarrow as pa
import pyarrow.parquet as pq

ROOT = Path(__file__).resolve().parent
SCHEMA = pa.schema([("day", pa.string()), ("station", pa.string()),
                    ("received", pa.int16()), ("zeros", pa.int16()),
                    ("coverage", pa.float64()), ("decision", pa.string()),
                    ("gaps", pa.string())])


def directory():
    db = sqlite3.connect(":memory:")
    try:
        db.executescript((ROOT/"stations.sql").read_text(encoding="utf-8"))
        return [s for s, in db.execute("SELECT code FROM stations ORDER BY code")]
    finally:
        db.close()


def gaps(stock):
    def clock(i):
        return f"{8+i//4:02}:{15*(i%4):02}"
    missing = []
    start = None
    for i, n in enumerate(stock + [0]):
        if n is None and start is None:
            start = i
        elif n is not None and start is not None:
            missing.append(f"{clock(start)}-{clock(i)}")
            start = None
    return ",".join(missing)


def summarize(day, stations, slots):
    rows = []
    for station in stations:
        stock = [slots.get((day, station, i), (0, None))[1] for i in range(4)]
        received = 4 - stock.count(None)
        rows.append(dict(day=day, station=station, received=received, zeros=stock.count(0),
                         coverage=received/4, decision="PASS" if received >= 3 else "HOLD",
                         gaps=gaps(stock)))
    return pa.Table.from_pylist(rows, schema=SCHEMA)


def apply(slots, events, stations, rejects):
    touched = set()
    for day, station, i, version, n in events:
        date.fromisoformat(day)
        if station not in stations:
            rejects.append([day, station, i, "ORPHAN"])
            continue
        if (any(type(v) is not int for v in (i, version, n))
                or not 0 <= i < 4 or n < 0 or version < 1):
            raise ValueError("invalid reading")
        key = day, station, i
        old, value = slots.get(key, (0, None))
        if old == version and value != n:
            raise ValueError("conflicting revision")
        if version > old:
            slots[key] = version, n
            touched.add(day)
    return touched


def publish(folder, stop, interrupt=False):
    folder.mkdir(exist_ok=True)
    manifest = folder/"current.json"
    stations = directory()
    pages = json.loads((ROOT/"pages.json").read_text(encoding="utf-8"))
    if manifest.exists():
        state = json.loads(manifest.read_text(encoding="utf-8"))
        slots = {(d, s, i): (v, n) for d, s, i, v, n in state["slots"]}
        changed = set()
    else:
        state = dict(cursor=0, files={}, rejects=[])
        slots = {}
        with (ROOT/"history.csv").open(encoding="utf-8", newline="") as f:
            reader = csv.DictReader(f)
            events = ((r["day"], r["station"], int(r["slot"]), int(r["revision"]),
                       int(r["bikes"])) for r in reader)
            changed = apply(slots, events, stations, state["rejects"])
    if not state["cursor"] <= stop <= len(pages):
        raise ValueError("cursor")
    for events in pages[state["cursor"]:stop]:
        changed.update(apply(slots, events, stations, state["rejects"]))
    for day in sorted(changed):
        table = summarize(day, stations, slots)
        name = f"{day}-{uuid4().hex}.parquet"
        pq.write_table(table, folder/name, compression="zstd")
        if not table.equals(pq.read_table(folder/name)):
            raise ValueError("read-back")
        state["files"][day] = name
    state.update(cursor=stop, slots=[[*k, *v] for k, v in sorted(slots.items())])
    tmp = folder/"pending.json"
    tmp.write_text(json.dumps(state, indent=2), encoding="utf-8")
    if interrupt:
        raise InterruptedError("before commit")
    tmp.replace(manifest)
    return sorted(changed)


def read(folder):
    state = json.loads((folder/"current.json").read_text(encoding="utf-8"))
    return [row for _, name in sorted(state["files"].items())
            for row in pq.read_table(folder/name).to_pylist()]


def audit(rows):
    db = sqlite3.connect(":memory:")
    try:
        db.execute("CREATE TABLE daily(day, station, received, zeros, coverage, decision, gaps,"
                   " PRIMARY KEY(day,station))")
        db.executemany("INSERT INTO daily VALUES "
                       "(:day,:station,:received,:zeros,:coverage,:decision,:gaps)", rows)
        return db.execute((ROOT/"audit.sql").read_text(encoding="utf-8")).fetchall()
    finally:
        db.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("stop", type=int)
    parser.add_argument("--interrupt", action="store_true")
    options = parser.parse_args()
    out = ROOT/"report"
    try:
        print("days", publish(out, options.stop, options.interrupt))
    except InterruptedError:
        print("STOP · pending.json")
    if (out/"current.json").exists():
        rows = read(out)
        for row in rows:
            print(row)
        print(audit(rows))
