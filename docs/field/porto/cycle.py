"""A finite observation of a continuously scheduled, incremental Kafka consumer."""

import csv
import json
import os
from pathlib import Path
import socket
import sys
import time

from confluent_kafka import Consumer, Producer, TopicPartition

HERE = Path(__file__).resolve().parent
ROOT = Path.cwd()
BOOT = "127.0.0.1:9092,127.0.0.1:9094,127.0.0.1:9096"
KEY = "projection.json"


def corrections():
    producer = Producer(
        {
            "bootstrap.servers": BOOT,
            "acks": "all",
            "enable.idempotence": True,
            "log_level": 0,
        }
    )
    delivered = []

    def ack(error, message):
        if error is None:
            delivered.append((message.partition(), message.offset()))

    with (HERE / "corrections.csv").open() as src:
        for row in csv.DictReader(src):
            producer.produce(
                "rides",
                partition=1,
                key=row["trip"],
                value=json.dumps(row),
                on_delivery=ack,
            )
    if producer.flush(20) != 0 or sorted(delivered) != [(1, 2), (1, 3)]:
        raise RuntimeError("Expected two more B8 events")
    (ROOT / "third-ready").touch()


def observe(db, wait):
    previous = []

    def poll():
        with db.cursor() as query:
            query.execute("""SELECT run_type,state,start_date,end_date FROM dag_run
                WHERE dag_id='porto_watch' ORDER BY id LIMIT 3""")
            runs = query.fetchall()
        states = [row[1] for row in runs]
        if states != previous:
            print("Airflow · @continuous", states, flush=True)
            previous[:] = states
        if "failed" in states:
            raise RuntimeError("Continuous DAG failed")
        if states[:2] == ["success", "success"] and not (ROOT / "third-ready").exists():
            corrections()
        if states == ["success"] * 3:
            return runs

    runs = wait(poll, "three scheduled DAG runs", timeout=250)
    if any(
        kind != "scheduled" or start is None or end is None or start > end
        for kind, _, start, end in runs
    ):
        raise RuntimeError("Expected three completed scheduled runs")
    if any(a[3] > b[2] for a, b in zip(runs, runs[1:])):
        raise RuntimeError("Overlapping DAG runs")
    cycles = [json.loads((ROOT / f"cycle-{i}.json").read_text()) for i in (1, 2, 3)]
    observed = [
        (r["start"], r["next"], r["events"], r["changed"], r["updated"], r["cents"])
        for r in cycles
    ]
    if observed != [
        ([0, 0], [4, 2], 6, True, 3, 2400),
        ([4, 2], [4, 2], 0, False, 0, 2400),
        ([4, 2], [4, 4], 2, True, 1, 2150),
    ]:
        raise RuntimeError("Unexpected offsets, object version or projection")
    report = dict(scheduled=len(runs), overlap=False, cycles=cycles)
    if os.environ["PORTO_MODE"] == "recovery":
        with db.cursor() as q:
            q.execute("""SELECT try_number,state FROM task_instance
                WHERE dag_id='porto_watch' AND task_id='project'
                AND run_id=(SELECT run_id FROM dag_run WHERE dag_id='porto_watch'
                            ORDER BY id LIMIT 1 OFFSET 2) ORDER BY try_number""")
            attempts = q.fetchall()
        if attempts != [(1, "failed"), (2, "success")]:
            raise RuntimeError("Expected a failed task followed by a successful retry")
        report["recovery"] = json.loads((ROOT / "repair.json").read_text())
        report["recovery"]["attempts"] = [state for _, state in attempts]
        writes = (ROOT / "checkpoint-writes.log").read_text().splitlines()
        if writes != ["1"]:
            raise RuntimeError(
                "Expected just one successful checkpoint write on the first attempt"
            )
        report["recovery"]["writes"] = [writes.count("1"), writes.count("2")]
        print("Airflow · retry confirmed · offsets reconciled", flush=True)
    return report


def read_range(c, initial, end, state):
    """Read the two fixed, complete log ranges used by the isolated lab."""
    from stages import check

    cursor = initial.copy()
    c.assign([TopicPartition("rides", p, pos) for p, pos in enumerate(initial)])
    while cursor != end:
        message = c.poll(timeout=10)
        check(message is not None and not message.error(), "incomplete read")
        p = message.partition()
        check(
            message.offset() == cursor[p] and cursor[p] < end[p],
            "out-of-window message",
        )
        cursor[p] += 1
        row = json.loads(message.value())
        key = row["trip"]
        candidate = [int(row["version"]), row["state"], int(row["cents"])]
        current = state["rides"].get(key)
        if not current or candidate[0] > current[0]:
            state["rides"][key] = candidate
        elif current[0] == candidate[0]:
            check(current == candidate, "conflicting ride version")


def process():
    sys.path.insert(0, str(HERE))
    from stages import store, committed, BUCKET, check

    index = 1 + len(list(ROOT.glob("cycle-*.json")))
    # @continuous may enqueue a further run before the supervisor tears down the sandbox.
    if index > 3:
        return
    if index == 3:
        deadline = time.monotonic() + 40
        while not (ROOT / "third-ready").exists():
            if time.monotonic() > deadline:
                raise TimeoutError("Correction not delivered")
            time.sleep(0.2)

    s3 = store()
    drill = index == 3 and os.environ["PORTO_MODE"] == "recovery"
    if drill:

        def audit(http_response, **kwargs):
            if 200 <= http_response.status_code < 300:
                with (ROOT / "checkpoint-writes.log").open("a") as log:
                    print(os.environ["PORTO_TRY"], file=log)

        s3.meta.events.register("after-call.s3.PutObject", audit)
    if index == 1:
        s3.create_bucket(Bucket=BUCKET)
        s3.put_object(
            Bucket=BUCKET, Key=KEY, Body=b'{"next":[0,0],"rides":{}}', IfNoneMatch="*"
        )
    obj = s3.get_object(Bucket=BUCKET, Key=KEY)
    state = json.loads(obj["Body"].read())
    before = state["rides"].copy()
    c = Consumer(
        {
            "bootstrap.servers": BOOT,
            "group.id": "watch",
            "enable.auto.commit": False,
            "enable.auto.offset.store": False,
            "log_level": 0,
        }
    )
    partitions = [TopicPartition("rides", p) for p in (0, 1)]
    try:
        initial = [max(0, x.offset) for x in committed(c, partitions)]
        if drill and os.environ["PORTO_TRY"] == "2":
            from recovery import repair

            repair(c, s3, partitions, initial, obj["ETag"], state, read_range)
            return
        check(initial == state["next"], "Kafka and S3 disagree. Stop and reconcile.")
        bounds = [c.get_watermark_offsets(tp, timeout=10) for tp in partitions]
        check(
            all(low <= start <= high for start, (low, high) in zip(initial, bounds)),
            "offset outside retained log",
        )
        end = [high for _, high in bounds]
        read_range(c, initial, end, state)
        if end != initial:
            state["next"] = end
            s3.put_object(
                Bucket=BUCKET,
                Key=KEY,
                Body=json.dumps(state, sort_keys=True).encode(),
                IfMatch=obj["ETag"],
            )
        saved = s3.get_object(Bucket=BUCKET, Key=KEY)
        check(json.loads(saved["Body"].read()) == state, "checkpoint differs")
        if drill:
            # Deliberately end this task process without running the commit or cleanup.
            check(
                initial == [4, 2]
                and end == [4, 4]
                and before["B8"] == [1, "CLOSED", 1200],
                "unexpected drill input",
            )
            check(
                saved["ETag"] != obj["ETag"]
                and state["rides"]["B8"] == [2, "CLOSED", 950],
                "correction not stored",
            )
            (ROOT / "interrupted.json").write_text(
                json.dumps(dict(etag=saved["ETag"], before=before))
            )
            print("Planned stop after S3 read-back, before Kafka commit", flush=True)
            os._exit(17)
        if end != initial:
            c.commit(
                offsets=[TopicPartition("rides", p, n) for p, n in enumerate(end)],
                asynchronous=False,
            )
        check(
            [x.offset for x in committed(c, partitions)] == end, "commit not confirmed"
        )
    finally:
        c.close()
    report = dict(
        start=initial,
        next=end,
        events=sum(end) - sum(initial),
        changed=saved["ETag"] != obj["ETag"],
        updated=sum(before.get(k) != v for k, v in state["rides"].items()),
        cents=sum(
            value for _, status, value in state["rides"].values() if status == "CLOSED"
        ),
    )
    (ROOT / f"cycle-{index}.json").write_text(json.dumps(report))


if __name__ == "__main__":
    if (
        ROOT != Path(os.environ["HOME"])
        or os.environ["PORTO_MODE"] not in ("continuous", "recovery")
        or {name for _, name in socket.if_nameindex()} != {"lo"}
    ):
        raise SystemExit("Use the isolated launcher")
    process()
