"""Run with python acceptance.py. Use only your own local submission."""
import csv
from pathlib import Path


def cases():
    with Path("trips.csv").open(encoding="utf-8") as src:
        events = [(k, int(v), s, int(n)) for k, v, s, n in list(csv.reader(src))[1:]]
    with Path("bank.csv").open(encoding="utf-8") as src:
        bank = [(k, int(n)) for k, n in list(csv.reader(src))[1:]]
    yield "clean", events, bank, ("publish", 2400, [])
    yield "replay", events * 2, bank, ("publish", 2400, [])
    yield "arrival order", events[::-1], bank, ("publish", 2400, [])
    yield "offset", events, [("A7", 1100), ("B8", 1300)], ("hold", 2400, ["A7", "B8"])
    yield "missing and extra", events, [("B8", 1200), ("X", 1200)], ("hold", 2400, ["A7", "X"])
    yield "late correction", events + [("B8", 2, "CLOSED", 800)], bank, ("hold", 2000, ["B8"])
    yield "reopen", events + [("C9", 3, "CLOSED", 600)], bank + [("C9", 600)], ("publish", 3000, [])
    yield "schema change", events + [("D1", 1, "REFUND", 20)], bank, ValueError
    yield "conflict", events + [("A7", 1, "CLOSED", 850)], bank, ValueError
    yield "duplicate bank key", events, bank * 2, ValueError


def check(fn):
    failures = []
    for label, events, bank, expected in cases():
        try:
            actual = fn(list(events), list(bank))
        except ValueError:
            actual = ValueError
        except Exception as error:
            actual = type(error).__name__
        ok = actual == expected
        print("OK" if ok else "REVIEW", label)
        if not ok:
            failures.append(label)
    return failures


if __name__ == "__main__":
    from submission import reconcile
    raise SystemExit(int(bool(check(reconcile))))
