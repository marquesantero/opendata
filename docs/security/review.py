"""Offline review of the fixed Farol P09 fixture. No external services."""
import csv
import io
import sys
from datetime import date
from pathlib import Path

CUTOFF = date(2026, 2, 8)
THRESHOLD = 5
HEADER = ["cutoff", "scope", "eligible", "on_time", "status"]


def read(name):
    with Path(name).open(encoding="utf-8", newline="") as stream:
        return list(csv.DictReader(stream))


def summary(orders):
    eligible = [row for row in orders if row["canceled"] == "0"]
    hits = sum(1 for row in eligible if row["delivered_on"] and
               date.fromisoformat(row["delivered_on"]) <= min(
                   date.fromisoformat(row["due_on"]), CUTOFF))
    return len(eligible), hits


def external(previous_store_report):
    # The only two permitted artifacts for this fixed, synthetic example.
    rows = read("orders.csv")
    n, hits = summary(rows)
    if n < THRESHOLD or previous_store_report:
        return [str(CUTOFF), "network", "", "", "WITHHELD"]
    return [str(CUTOFF), "network", str(n), str(hits), "AGGREGATE_ONLY"]


def partner_allowed(hour, resource, action):
    return 9 <= hour < 11 and resource == "partner_report" and action == "read"


def validate_export(text, prior):
    rows = list(csv.reader(io.StringIO(text), strict=True))
    if rows != [HEADER, external(prior)]:
        raise ValueError("Unexpected schema, scope, data or disclosure context")
    return True


def verify():
    rows = read("orders.csv")
    assert len(rows) == len({row["order_id"] for row in rows}) == 8
    assert summary(rows) == (7, 4)
    stores = {code: summary([r for r in rows if r["store_id"] == code])
              for code in ("007", "7")}
    assert stores == {"007": (4, 2), "7": (3, 2)}
    assert all(n < THRESHOLD for n, _ in stores.values())
    assert tuple(a-b for a, b in zip(summary(rows), stores["007"])) == stores["7"]
    assert external(False)[2:4] == ["7", "4"]
    assert external(True)[2:4] == ["", ""]
    for hour in (8, 9, 10, 11):
        assert partner_allowed(hour, "partner_report", "read") == (hour in (9, 10))
        assert not partner_allowed(hour, "landing", "read")
        assert not partner_allowed(hour, "partner_report", "append")
    completed = [r for r in read("audit.csv")
                 if r["principal"] == "analyst" and r["resource"] == "schedule_007"
                 and r["operation"] == "read" and r["decision"] == "allow"
                 and r["outcome"] == "completed"
                 and r["at_utc"] >= "2026-02-09T11:00:00Z"]
    assert [r["reason"] for r in completed] == ["legacy_group"]
    print("P09 OK · internal checks only")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O to enable assertions")
    verify()
    if len(sys.argv) > 1:
        if len(sys.argv) != 3 or sys.argv[2] not in {"prior", "no-prior"}:
            raise SystemExit("python3 review.py partner-report.csv prior|no-prior")
        validate_export(Path(sys.argv[1]).read_text(encoding="utf-8"), sys.argv[2] == "prior")
        print("CSV OK")
