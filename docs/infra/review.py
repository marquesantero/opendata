"""P10 · Recalculate the synthetic bill from runs.csv using the standard library."""
import csv
import json
import sys
from decimal import Decimal as D
from pathlib import Path
from statistics import median


def read(path):
    with Path(path).open(encoding="utf-8", newline="") as stream:
        return list(csv.DictReader(stream, strict=True))


def calculate(row, startup):
    w, rate = int(row["workers"]), int(row["brl_per_worker_hour"])
    seconds, useful = int(row["seconds"]), int(row["rows_out"])
    elapsed = seconds + startup
    cost = D(w * rate * elapsed) / 3600
    return dict(setup=row["setup"], run=int(row["run"]), workers=w,
                rate_brl_hour=rate, rows_in=int(row["rows_in"]), rows_out=useful,
                startup_s=startup, compute_s=seconds, elapsed_s=elapsed,
                billed_s=elapsed, cost_brl=cost,
                brl_per_million_out=cost * 1000000 / useful,
                met_150=int(elapsed <= 150), met_210=int(elapsed <= 210))


def review(rows):
    cases = []
    for startup in (0, 25):
        for limit in (210, 150):
            valid = []
            for name in ("A", "B"):
                group = [r for r in rows if r["setup"] == name and r["startup_s"] == startup]
                cost = sum(r["cost_brl"] for r in group)
                volume = sum(r["rows_out"] for r in group)
                times = [r["elapsed_s"] for r in group]
                hits = sum(t <= limit for t in times)
                assert len(group) == 3 and volume == 2997000
                if hits == len(group):
                    valid.append((cost, name))
                print(f"{name} | startup {startup:2} | limit {limit} | {hits}/3 | "
                      f"median {median(times)} | BRL {cost:.4f} | "
                      f"BRL/M {cost * 1000000 / volume:.4f}")
            selection = min(valid)[1] if valid else "none"
            cases.append((startup, limit, selection))
            print("=>", selection)
    return cases


def verify(rows, cases, csv_path, json_path):
    exported = read(csv_path)
    assert len(exported) == len(rows)
    for actual, expected in zip(exported, rows):
        assert actual.keys() == expected.keys()
        for key, value in expected.items():
            if isinstance(value, D):
                assert abs(D(actual[key]) - value) <= D("0.000000005"), key
            else:
                assert actual[key] == str(value), key
    doc = json.loads(Path(json_path).read_text(encoding="utf-8"))
    assert doc["review"].strip()
    assert [(c["startup_s"], c["deadline_s"], c["selection"])
            for c in doc["recommendations"]] == cases
    print("CSV + decisions OK · reasoning requires human review")


if __name__ == "__main__":
    if not __debug__ or len(sys.argv) not in (1, 3):
        raise SystemExit("python3 review.py [P10-runs.csv P10-review.json]")
    source = read("runs.csv")
    assert len(source) == 6
    runs = [calculate(row, start) for start in (0, 25) for row in source]
    decisions = review(runs)
    assert [d[2] for d in decisions] == ["A", "B", "B", "none"]
    if len(sys.argv) == 3:
        verify(runs, decisions, *sys.argv[1:])
