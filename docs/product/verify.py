"""Run python3 verify.py in a fresh extraction of P12. Standard library only."""
import csv
import io
import json
from pathlib import Path
from release import Store, exercise, prepare, source


def changed(text, mutate):
    rows = list(csv.reader(io.StringIO(text)))
    mutate(rows)
    out = io.StringIO()
    csv.writer(out).writerows(rows)
    return out.getvalue()


def check():
    result = exercise()
    assert result["metrics"] == dict(valid=8, sold=7, sales_cents=65000, cash_cents=63000)
    assert prepare(source("resend"))["can_submit"]
    assert not prepare(source("resend"), False)["can_submit"]
    assert result["offset"] == ["E01", "E02"]
    assert [x[1:] for x in result["history"]] == [
        ["published","v1"],["replay","v1"],["hold","v1"],
        ["interrupted","v1"],["ack_lost","v3"],["replay","v3"]]
    assert result["unconfirmed"] == ["v3","hold","v1"]
    store, good = Store(), source("delivery")
    assert store.submit("v1", good) == "published"
    assert store.submit("v1", changed(good, lambda rows: rows.append(rows.pop(1)))) == "replay"
    assert store.submit("v2", changed(good, lambda rows: rows.append(rows[1]))) == "invalid"
    assert store.submit("v2", changed(good, lambda rows: rows.pop())) == "hold"
    for col, val in [(0, "E99"), (1, "1002"), (2, "2026-01-29"), (3, "120.01")]:
        assert store.submit("v2", changed(good, lambda rows: rows[1].__setitem__(col, val))) == "hold"
    assert store.submit("v2", None) == "hold"
    assert store.visible == "v1" and len(store.editions) == 1
    assert prepare(source("offset"))["cash_cents"] == 63000
    return result


def isolated_events():
    # P05 is a separate test. Never add this balance to sales or cash.
    current, conflicts = {}, set()
    rows = [json.loads(x) for x in Path("events.jsonl").read_text().splitlines()]
    for line in rows + rows:
        key, version = line["id"], line["version"]
        body = (line["op"], line.get("amount"), line["event_time"])
        if key not in current or version > current[key][0]:
            current[key] = (version, body)
        elif current[key][0] == version and body != current[key][1]:
            conflicts.add((key,version))
    assert conflicts == {("E02", 2)} and current["E01"][1][0] == "DELETE"
    assert sum(payload[1] or 0 for _,payload in current.values()) == 140


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Enable assertions. Run without -O.")
    r = check()
    isolated_events()
    print("Sales, cash, replay, interruption, lost response and isolated CDC OK")
    if Path("P12.json").exists():
        doc = json.loads(Path("P12.json").read_text(encoding="utf-8"))
        assert doc["currency"] in ("BRL", "USD") and doc["as_of"] == "2026-02-08"
        assert doc["metrics"] == r["metrics"] and doc["history"] == r["history"]
        assert doc["offset"] == r["offset"] and doc["unconfirmed"] == r["unconfirmed"]
        assert doc["scenario"]["close"] == "17:45" and doc["scenario"]["decision"] == "hold"
        assert doc["scenario"]["check_again"] == "17:43" and doc["scenario"]["visible"] == "v1"
        assert doc["access"] == "aggregates_only" and doc["cost"]["daily_cost"] == 273.2
        assert doc["rubric"] and len(doc["rubric"]) == 4
        assert all(x in ("missing","partial","demonstrated") for x in doc["rubric"].values())
        assert all(doc["writing"].get(k, "").strip() for k in ("impact","evidence","notice","decision","executive"))
        print("P12.json matches the case. Written answers and rubric require human review.")
