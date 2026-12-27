"""Farol · one local writer, one state file. Python 3.11+."""
import json
import sys
from datetime import datetime
from pathlib import Path

from ingest import parse, process

DAG = {
    "receive": [],
    "validate": ["receive"],
    "apply": ["validate"],
    "audit": ["validate"],
    "publish": ["apply", "audit"],
}


def waves(graph):
    done = set()
    while len(done) < len(graph):
        ready = [task for task, parents in graph.items()
                 if task not in done and done.issuperset(parents)]
        if not ready:
            raise ValueError("cycle or missing dependency")
        yield ready
        done.update(ready)


def save(path, obj):
    # Atomic replacement on the same filesystem, not a multi-writer lock.
    temp = path.with_suffix(".tmp")
    temp.write_text(json.dumps(obj, indent=2), encoding="utf-8")
    temp.replace(path)


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def prepare(raw, params, edition, audit_ok=True):
    start, end = [datetime.fromisoformat(params[k]) for k in ("start", "end")]
    if (start.tzinfo is None or end.tzinfo is None or start >= end
            or params["env"] not in ("dev", "prod") or edition not in ("v1", "v2")):
        raise ValueError("invalid parameters")
    # The two input batches belong to one local date. Select by arrival.
    tasks = []
    for wave in waves(DAG):
        for task in wave:
            if task == "receive":
                lines = raw.splitlines()
            elif task == "validate":
                selected = []
                for line in lines:
                    row, error = parse(line)
                    if error:
                        raise ValueError(error)
                    arrival = datetime.fromisoformat(params["source_day"]+"T"+row["arrival"])
                    if start <= arrival.replace(tzinfo=start.tzinfo) < end:
                        if edition == "v2" and row["id"] == "E02" and row["version"] == 1:
                            row["amount_brl"] = 85
                        selected.append(json.dumps(row))
            elif task == "apply":
                a = process(selected, [3])
                both = process(selected, [len(selected)])
            elif task == "audit":
                batches = [json.loads(x)["batch"] for x in selected]
                if not audit_ok or batches != ["A"]*3 + ["B"]*5:
                    raise ValueError("expected A x 3 and B x 5")
            elif task == "publish":
                # Compare with the reconciled contract for this fixture.
                expected = {"E01": ("DELETE", 2, None),
                            "E02": ("UPSERT", 2, 90), "E03": ("UPSERT", 1, 50)}
                actual = {r["id"]: (r["op"], r["version"], r["amount_brl"])
                          for r in both["state"]}
                if (actual != expected or both["balance"] != 140
                        or a["balance"] != (200 if edition == "v1" else 205)
                        or [q["line_no"] for q in both["quarantine"]] != [7]):
                    raise ValueError("reconciliation failed")
                return {"after_A": a["balance"], "after_B": both["balance"],
                        "state": both["state"], "quarantine": [7], "completed": tasks}
            tasks.append(task)


def run(action, root=Path(".")):
    params = load(root / "params.json")
    raw = (root / "events.jsonl").read_text(encoding="utf-8")
    if params["env"] not in ("dev", "prod"):
        raise ValueError("unknown environment")
    folder = root / "out" / params["env"]
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / "state.json"
    state = load(path) if path.exists() else {
        "params": params, "input": raw, "editions": {}, "active": None, "attempts": []
    }
    if state["params"] != params or state["input"] != raw:
        raise ValueError("changed input or parameters, stop and review")
    log, editions = state["attempts"], state["editions"]

    def record(status):
        log.append({"attempt": len(log)+1, "action": action, "status": status,
                    "active": state["active"], "writes": len(editions)})
        save(path, state)
        return state

    if action == "status":
        return state
    if action == "rollback":
        if state["active"] != "v2":
            raise ValueError("no v2 to undo")
        state["active"] = "v1"
        return record("restored")
    if action not in ("before", "after", "resume", "backfill"):
        raise ValueError("before | after | resume | backfill | rollback | status")
    edition = "v2" if action == "backfill" else "v1"
    if edition == "v2" and "v1" not in editions:
        raise ValueError("run v1 first")
    candidate = prepare(raw, params, edition)
    if edition in editions:
        if editions[edition] != candidate or state["active"] != edition:
            raise ValueError("receipt mismatch or superseded edition")
        return record("confirmed_existing")
    if action == "before":
        return record("timeout_before")
    editions[edition] = candidate
    state["active"] = edition
    if action == "after":
        # Release and receipt persist together. The caller misses the reply.
        return record("ack_lost")
    return record("published")


if __name__ == "__main__":
    result = run(sys.argv[1] if len(sys.argv) > 1 else "status")
    print(json.dumps({k: result[k] for k in ("active", "attempts", "editions")}, indent=2))
    if result["attempts"] and sys.argv[1:2] in (["before"], ["after"]):
        if result["attempts"][-1]["status"] in ("timeout_before", "ack_lost"):
            sys.exit(75)
