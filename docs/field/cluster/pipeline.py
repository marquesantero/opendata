"""Dagster orchestrates the two consumers, verifies the statement and gates publication."""
from pathlib import Path
import json
import subprocess
import sys

from dagster import DagsterInstance, Failure, RetryRequested, job, op
import psycopg

HERE = Path(__file__).resolve().parent


def consumer(name, crash=False):
    options = dict(CONFIG[name], crash=crash)
    task = subprocess.run([sys.executable, "-I", "-B", HERE / "worker.py"],
                          input=json.dumps(options), text=True, capture_output=True, timeout=35)
    if task.returncode == 42 and crash:
        raise RetryRequested(max_retries=1, seconds_to_wait=2)
    if task.returncode:
        raise Failure("Worker failed: " + task.stderr[-900:])
    return json.loads(task.stdout)


@op
def audit():
    return consumer("audit")


@op
def settlement(context):
    return consumer("settlement", CONFIG["failure"] and context.retry_number == 0)


@op
def reconcile(audited, posted):
    with psycopg.connect(**CONFIG["publisher"]) as db:
        observed = db.execute("SELECT count(*) FROM arrivals").fetchone()[0]
        actual = db.execute("""
            WITH ranked AS (
              SELECT *, row_number() OVER (PARTITION BY trip ORDER BY version DESC) AS rn
              FROM versions
            )
            SELECT trip,cents FROM ranked WHERE rn=1 AND state='CLOSED' ORDER BY trip
        """).fetchall()
        quarantined = db.execute("SELECT count(*) FROM quarantine").fetchone()[0]
    expected = sorted((x[0], x[1]) for x in CONFIG["statement"])
    reason = "clear"
    if not (observed == len(audited) == len(posted) == CONFIG["audit"]["count"]):
        reason = "incomplete"
    elif quarantined:
        reason = "conflict"
    elif not actual or actual != expected:
        reason = "mismatch"
    return {"decision": reason, "cents": sum(amount for _, amount in actual),
            "statement_cents": sum(amount for _, amount in expected), "quarantine": quarantined}


@op
def publish(check):
    if check["decision"] != "clear":
        return "hold"
    with psycopg.connect(**CONFIG["publisher"]) as db:
        db.execute("INSERT INTO releases VALUES (1,%s)", (check["cents"],))
    return "published"


@job
def close_day():
    publish(reconcile(audit(), settlement()))


if __name__ == "__main__":
    CONFIG = json.load(sys.stdin)
    # The coordinator is local. Workers have separate PIDs and connections.
    with DagsterInstance.ephemeral() as instance:
        run = close_day.execute_in_process(instance=instance)
        events = [e for e in run.all_events if e.event_type_value == "STEP_UP_FOR_RETRY"]
        data = {name: run.output_for_node(name) for name in ("audit", "settlement", "reconcile", "publish")}
        print(json.dumps(dict(data, retries=[e.step_key for e in events])))
