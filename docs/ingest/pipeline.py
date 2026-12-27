"""Farol · JSONL → decisions, current state and quarantine. Python 3.10+."""
import json
import re
from pathlib import Path


def parse(raw):
    try:
        row = json.loads(raw)
    except ValueError:
        return None, "invalid_json"
    if not isinstance(row, dict):
        return None, "object_required"
    for key in ("batch", "id", "version", "op", "arrival", "event_time"):
        if key not in row:
            return None, "missing_" + key
    for key in ("batch", "id"):
        if not isinstance(row[key], str) or not row[key].strip():
            return None, "invalid_" + key
    for key in ("arrival", "event_time"):
        if not re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d", str(row[key])):
            return None, "invalid_" + key
    if type(row["version"]) is not int or not 1 <= row["version"] <= 10**9:
        return None, "invalid_version"
    if row["op"] not in ("UPSERT", "DELETE"):
        return None, "invalid_op"
    if row["op"] == "UPSERT":
        amount = row.get("amount_brl")
        if type(amount) is not int or not 0 <= amount <= 10**9:
            return None, "invalid_amount"
    elif row.get("amount_brl") is not None:
        return None, "unexpected_amount"
    return row, None


def decide(state, event):
    key = event["id"]
    old = state.get(key)
    version = event["version"]
    value = (event["op"], event.get("amount_brl"), event["event_time"])
    if old:
        if version < old["version"]:
            return "stale"
        if version == old["version"]:
            prior = (old["op"], old.get("amount_brl"), old["event_time"])
            return "retry" if prior == value else "conflict"
    state[key] = {field: event.get(field) for field in
                  ("id", "op", "version", "amount_brl", "event_time")}
    return "deleted" if event["op"] == "DELETE" else "applied"


def process(lines, passes):
    state, history, quarantine = {}, [], {}
    for attempt, limit in enumerate(passes, 1):
        for position, raw in enumerate(lines[:limit], 1):
            event, reason = parse(raw)
            if reason is None:
                reason = decide(state, event)
            entry = {"attempt": attempt, "line_no": position,
                     "id": event["id"] if event else None,
                     "decision": reason}
            history.append(entry)
            if reason not in ("applied", "deleted", "retry", "stale"):
                quarantine.setdefault(position, {**entry, "raw": raw})
    active = [x for x in state.values() if x["op"] == "UPSERT"]
    return {"state": list(state.values()), "history": history,
            "quarantine": list(quarantine.values()),
            "balance": sum(x["amount_brl"] for x in active)}


if __name__ == "__main__":
    lines = Path("events.jsonl").read_text(encoding="utf-8").splitlines()
    report = process(lines, [5, len(lines), len(lines)])
    Path("aceitos.json").write_text(json.dumps(report, ensure_ascii=False,
                                    indent=2), encoding="utf-8")
    print(report["state"])
    print("BRL", report["balance"], "· quarantine", len(report["quarantine"]))
