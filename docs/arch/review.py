"""Independent P11 calculations. Run inside the extracted kit with Python 3.9+."""
import csv
import json
import sys
from math import ceil, isclose
from pathlib import Path
from recovery_lab import drill


def simulate(name, capacity, interval, outage):
    assert capacity in (200, 300, 400)
    assert interval in ((300, 480, 600) if name == "A" else (30, 60, 120))
    assert outage in (0, 240, 480)
    # Closed form for a FIFO fluid queue with a source buffer.
    def unread(t):
        if t <= 600:
            return max(0, t * 300 - capacity * max(0, t-outage))
        return max(0, unread(600) - (t - 600) * (capacity - 100))
    peak = max(unread(outage), unread(600))
    wait = max(outage, ceil(peak / capacity))
    fixed, price = (20, .02) if name == "A" else (50, .005)
    worker = 24 * 3 * capacity / 100
    daily = fixed + worker + 86400 / interval * price
    result = dict(held=outage*300, peak=peak, backlog_at_600=unread(600),
                  drain_s=ceil(unread(600)/(capacity-100)), wait_s=wait,
                  processing_s=240, retry_s=180, budget_s=wait+interval+420,
                  worker_brl=worker, fixed_brl=fixed, trigger_brl=86400/interval*price, daily_brl=daily)
    return result, [unread(t) for t in range(0, 2401, 60)]


def check(report, trace):
    doc = json.loads(Path(report).read_text(encoding="utf-8"))
    assert doc["review"].strip() and doc["selected"] in ("A", "B")
    normal = doc["proposals"]
    failed = doc["incident"]["measurements"]
    assert len(normal) == len(failed) == 2
    assert failed[0]["disconnect_s"] == failed[1]["disconnect_s"] in (240, 480)
    assert doc["incident"]["buffer_events"] in (50000, 100000, 150000)
    assert doc["incident"]["buffer_events"] >= 300 * failed[0]["disconnect_s"]
    columns = []
    for i, row in enumerate(normal + failed):
        name = "AB"[i % 2]
        assert row["design"] == name
        if i < 2:
            assert row["disconnect_s"] == 0
        base = normal[i % 2]
        assert (row["events_per_s"], row["poll_s"]) == (base["events_per_s"], base["poll_s"])
        metrics, history = simulate(name, row["events_per_s"], row["poll_s"], row["disconnect_s"])
        for key, value in metrics.items():
            assert isclose(row[key], value, abs_tol=1e-8), (name, key, value)
        if i < 2 and name == doc["selected"]:
            assert metrics["budget_s"] <= 900
        columns.append(history)
    with Path(trace).open(encoding="utf-8", newline="") as stream:
        reader = csv.reader(stream)
        assert next(reader) == ["second","A_normal","B_normal","A_outage","B_outage"]
        assert [list(map(int, row)) for row in reader] == [
            [i*60, *values] for i, values in enumerate(zip(*columns))]
    assert doc["replay"] == drill(5)
    with Path("payments.csv").open(encoding="utf-8", newline="") as stream:
        entries = [[r["event_id"], int(r["amount_brl"]), int(r["amount_brl"])]
                   for r in csv.DictReader(stream) if r["posted_on"] == "2026-02-01"]
    assert doc["statement"]["rows"] == entries
    assert doc["statement"]["gross"] == doc["statement"]["book"] == sum(r[1] for r in entries)
    assert doc["statement"]["mismatch"] == 0
    assert doc["incident"]["actions"] == ["link_down","label_last_cutoff","resume_from_checkpoint",
                                          "repeat_delivery","resolve_conflict_v3","reconcile_independent_statement"]
    assert doc["recovery"]["restore_point"] == "10:20" and doc["recovery"]["verified"] == "11:10"
    print("P11 OK · Review the rationale and diagrams with your team.")


if __name__ == "__main__":
    if not __debug__ or len(sys.argv) not in [1, 3]:
        raise SystemExit("python3 review.py [P11.json P11.csv]")
    if len(sys.argv) == 3:
        check(*sys.argv[1:])
    else:
        for name, rate, interval in [("A",200,600), ("B",300,60)]:
            for loss in [0,240,480]:
                x, _ = simulate(name,rate,interval,loss)
                print(name, "link down (s)", loss, "peak", x["peak"], "budget (s)", x["budget_s"], "BRL/day", round(x["daily_brl"], 2))
