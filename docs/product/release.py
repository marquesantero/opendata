"""Farol P12 · fixed, synthetic snapshot. Money is compared in integer cents."""
import csv
import io
import json
from datetime import date
from decimal import Decimal
from pathlib import Path

CUTOFF = "2026-02-08"
SCHEMA = {
    "orders": "order_id,store_id,ordered_on,amount_brl,canceled,due_on,delivered_on",
    "items": "order_id,line_id,sku,amount_brl",
    "payments": "event_id,order_id,posted_on,amount_brl",
}


def cents(value):
    amount = Decimal(value) * 100
    if not amount.is_finite() or amount != amount.to_integral_value():
        raise ValueError("money")
    return int(amount)


def records(text, kind):
    csv_rows = csv.DictReader(io.StringIO(text), strict=True)
    if csv_rows.fieldnames != SCHEMA[kind].split(","):
        raise ValueError("schema")
    result = {}
    for row in csv_rows:
        if None in row or any(not str(v or "").strip() for k, v in row.items() if k != "delivered_on"):
            raise ValueError("incomplete")
        key = (row["order_id"], row["line_id"]) if kind == "items" else row.get("event_id", row["order_id"])
        if key in result:
            raise ValueError("duplicate " + str(key))
        for field in ("posted_on", "ordered_on", "delivered_on", "due_on"):
            if row.get(field):
                dt = date.fromisoformat(row[field])
                if field != "due_on" and dt > date.fromisoformat(CUTOFF):
                    raise ValueError("after cutoff")
        row["amount_cents"] = cents(row.pop("amount_brl"))
        if kind == "orders" and row["canceled"] not in {"0", "1"}:
            raise ValueError("status")
        result[key] = row
    return result


def source(kind):
    return Path(kind + ".csv").read_text(encoding="utf-8")


def prepare(candidate, replacement=True):
    orders = records(source("orders"), "orders")
    items = records(source("items"), "items")
    if len(orders) != 8 or len(items) != 9 or {key[0] for key in items} != set(orders):
        raise ValueError("order coverage")
    totals = {key: 0 for key in orders}
    for (key, _), item in items.items():
        totals[key] += item["amount_cents"]
    if any(totals[k] != row["amount_cents"] for k, row in orders.items()):
        raise ValueError("item total")
    sales = [r for r in orders.values() if r["canceled"] == "0"]
    expected = records(source("payments"), "payments")
    if len(expected) != 8 or any(r["order_id"] not in orders for r in expected.values()):
        raise ValueError("reference")
    actual = records(candidate, "payments") if candidate is not None else {}
    diff = sorted(k for k in set(actual) | set(expected) if actual.get(k) != expected.get(k))
    return {
        "as_of": CUTOFF, "valid": len(orders), "sold": len(sales),
        "sales_cents": sum(r["amount_cents"] for r in sales),
        "cash_cents": None if candidate is None else sum(r["amount_cents"] for r in actual.values()),
        "diff": diff, "confirmed": bool(replacement),
        "can_submit": candidate is not None and not diff and bool(replacement),
        "content": {"orders": orders, "items": sorted(items.values(), key=lambda r: (r["order_id"], r["line_id"])),
                    "entries": actual},
    }


class Store:
    """Immutable editions and a pointer to the last reconciled technical result."""
    def __init__(self):
        self.editions = {}
        self.visible = None
        self.log = []

    def submit(self, edition, body, confirmed=True, fault=""):
        try:
            record = prepare(body, confirmed)
        except (ValueError, ArithmeticError, csv.Error):
            status = "invalid"
        else:
            if not record["can_submit"]:
                status = "hold"
            elif edition in self.editions:
                status = "replay" if self.editions[edition] == record else "conflicting_id"
            elif fault == "before":
                status = "interrupted"
            else:
                self.editions[edition] = record
                self.visible = edition
                status = "ack_lost" if fault == "after" else "published"
        self.log.append([edition, status, self.visible])
        return status


def exercise():
    good = source("delivery")
    resend = source("resend")
    bad = source("offset")
    store = Store()
    store.submit("v1", good)
    store.submit("v1", good)
    store.submit("v2", bad)
    store.submit("v3", resend, fault="before")
    store.submit("v3", resend, fault="after")
    store.submit("v3", resend)
    alternate = Store()
    alternate.submit("v1", good)
    alternate.submit("v2", bad)
    alternate.submit("v3", resend, confirmed=False)
    record = store.editions[store.visible]
    return {"metrics": {k: record[k] for k in ("valid", "sold", "sales_cents", "cash_cents")},
            "offset": prepare(bad)["diff"], "history": store.log,
            "unconfirmed": alternate.log[-1], "finance": "requires human approval"}


if __name__ == "__main__":
    print(json.dumps(exercise(), indent=2))
