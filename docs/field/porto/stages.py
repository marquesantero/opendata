"""Task processes. All objects live in the namespace's own S3 endpoint."""

import csv
import hashlib
import json
import os
from pathlib import Path
import socket
import subprocess
import sys

import boto3
from botocore.config import Config

ROOT = Path(os.environ["HOME"])
HERE = Path(__file__).resolve().parent
MODE = os.environ["PORTO_MODE"]
BUCKET = "porto-giro"


def check(ok, message):
    if not ok:
        raise RuntimeError(message)


def store():
    return boto3.client(
        "s3",
        endpoint_url="http://127.0.0.1:8333",
        region_name="us-east-1",
        config=Config(
            s3={"addressing_style": "path"}, connect_timeout=3, read_timeout=12
        ),
    )


def get(key):
    return store().get_object(Bucket=BUCKET, Key=key)["Body"].read()


def put(key, data):
    store().put_object(Bucket=BUCKET, Key=key, Body=data)
    check(get(key) == data, "object round trip")


def committed(consumer, partitions):
    """A cold group coordinator may still be loading the offsets topic."""
    import time
    from confluent_kafka import KafkaError, KafkaException

    transient = {
        KafkaError.COORDINATOR_LOAD_IN_PROGRESS,
        KafkaError.NOT_COORDINATOR,
        KafkaError.COORDINATOR_NOT_AVAILABLE,
    }
    for attempt in range(5):
        try:
            result = consumer.committed(partitions, timeout=8)
            for item in result:
                if item.error:
                    raise KafkaException(item.error)
            return result
        except KafkaException as exc:
            if attempt == 4 or exc.args[0].code() not in transient:
                raise
            time.sleep(0.25 * 2**attempt)


def bronze():
    from confluent_kafka import Consumer, TopicPartition

    s3 = store()
    if BUCKET not in [b["Name"] for b in s3.list_buckets()["Buckets"]]:
        s3.create_bucket(Bucket=BUCKET)
        put("current.json", b'{"cents":1800,"batch":0}')
    consumer = Consumer(
        {
            "bootstrap.servers": "127.0.0.1:9092,127.0.0.1:9094,127.0.0.1:9096",
            "group.id": "finance",
            "enable.auto.commit": False,
            "enable.auto.offset.store": False,
            "auto.offset.reset": "earliest",
            "log_level": 0,
        }
    )
    partitions = [TopicPartition("rides", p) for p in (0, 1)]
    try:
        previous = committed(consumer, partitions)
        check(all(x.offset < 0 for x in previous), "offsets moved before confirmation")
        consumer.assign([TopicPartition("rides", p, 0) for p in (0, 1)])
        parts = [[], []]
        for _ in range(6):
            msg = consumer.poll(timeout=15)
            check(msg is not None and not msg.error(), "Kafka poll")
            p = msg.partition()
            check(msg.offset() == len(parts[p]), "offset gap")
            parts[p].append(
                dict(json.loads(msg.value()), partition=p, offset=msg.offset())
            )
        keys = [f"bronze/p{p}.jsonl" for p in (0, 1)]
        existing = {
            obj["Key"]
            for obj in s3.list_objects_v2(Bucket=BUCKET, Prefix="bronze/").get(
                "Contents", []
            )
        }
        check(existing in (set(), {keys[0]}), "unexpected partial batch")
        for i, key in enumerate(keys):
            payload = b"".join(
                json.dumps(row, sort_keys=True).encode() + b"\n" for row in parts[i]
            )
            if key in existing:
                check(get(key) == payload, "replay differs from stored batch")
            else:
                put(key, payload)
            if not existing:
                raise RuntimeError(
                    "Planned interruption after first object, before committing Kafka offsets"
                )
        offsets = [
            TopicPartition("rides", p, len(rows)) for p, rows in enumerate(parts)
        ]
        consumer.commit(offsets=offsets, asynchronous=False)
        saved = [x.offset for x in committed(consumer, partitions)]
        check(saved == [4, 2], "wrong next offsets")
        return {"next_offsets": saved, "reused": len(existing), "objects": len(keys)}
    finally:
        consumer.close()


def silver():
    submit = Path(os.environ["SPARK_HOME"]) / "bin/spark-submit"
    subprocess.run(
        [
            submit,
            "--master",
            "spark://127.0.0.1:7077",
            "--total-executor-cores",
            "2",
            "--executor-cores",
            "1",
            "--executor-memory",
            "768m",
            "--driver-memory",
            "768m",
            HERE / "transform.py",
        ],
        timeout=155,
        check=True,
    )
    data = next((ROOT / "silver").glob("part-*.parquet")).read_bytes()
    check(data[:4] == data[-4:] == b"PAR1", "invalid parquet")
    put("staging/batch.parquet", data)
    return {
        **json.loads((ROOT / "spark.json").read_text()),
        "sha256": hashlib.sha256(data).hexdigest(),
    }


def verify():
    batch = get("staging/batch.parquet")
    actual = json.loads((ROOT / "silver.json").read_text())
    check(hashlib.sha256(batch).hexdigest() == actual["sha256"], "digest mismatch")
    with (HERE.parent / "bank.csv").open() as src:
        expected = sorted([r["trip"], int(r["cents"])] for r in csv.DictReader(src))
    if MODE == "mismatch":
        expected = [["A7", 1300], ["B8", 1100]]
    result = {
        "rows": expected,
        "matches": expected == actual["rows"],
        "statement": sum(r[1] for r in expected),
    }
    if MODE == "all":
        sys.path.insert(0, str(HERE))
        import kube

        result["kubernetes"] = kube.run(batch)
    return result


def prepare_writer(gate):
    global start_writes
    start_writes = gate


def publish_candidate(args):
    from botocore.exceptions import ClientError

    writer, candidate = args
    client = store()
    obj = client.get_object(Bucket=BUCKET, Key="current.json")
    check(
        json.loads(obj["Body"].read()) == {"batch": 0, "cents": 1800}, "unexpected base"
    )
    start_writes.wait(timeout=20)
    try:
        reply = client.put_object(
            Bucket=BUCKET,
            Key="current.json",
            Body=json.dumps(dict(candidate, writer=writer)).encode(),
            IfMatch=obj["ETag"],
        )
        status = reply["ResponseMetadata"]["HTTPStatusCode"]
    except ClientError as exc:
        if exc.response["ResponseMetadata"]["HTTPStatusCode"] != 412:
            raise
        status = 412
    return writer, status, obj["ETag"], os.getpid()


def compete(candidate):
    import multiprocessing

    ctx = multiprocessing.get_context("spawn")
    gate = ctx.Barrier(2)
    with ctx.Pool(2, initializer=prepare_writer, initargs=(gate,)) as pool:
        results = pool.map_async(
            publish_candidate, [(name, candidate) for name in ("A", "B")]
        ).get(40)
    check(
        len({r[3] for r in results}) == 2 and results[0][2] == results[1][2],
        "expected two writers at one base",
    )
    codes = {writer: status for writer, status, _, _ in results}
    check(
        sorted(codes.values()) == [200, 412],
        "conditional write did not reject the stale publisher",
    )
    winner = next(w for w in codes if codes[w] == 200)
    pointer = json.loads(get("current.json"))
    check(
        pointer == dict(candidate, writer=winner),
        "read-back differs from accepted writer",
    )
    return pointer, dict(
        status=codes, winner=winner, base=0, visible_batch=pointer["batch"]
    )


def release():
    report = json.loads((ROOT / "verify.json").read_text())
    actual = json.loads((ROOT / "silver.json").read_text())
    current = json.loads(get("current.json"))
    check(current == {"batch": 0, "cents": 1800}, "unexpected current release")
    if MODE == "all":
        check(
            report["kubernetes"]["sha256"] == actual["sha256"],
            "missing Job confirmation",
        )
    if report["matches"]:
        batch = get("staging/batch.parquet")
        digest = hashlib.sha256(batch).hexdigest()
        check(digest == actual["sha256"], "staged object changed")
        key = f"releases/{digest}.parquet"
        put(key, batch)
        current = dict(
            batch=1, cents=sum(row[1] for row in actual["rows"]), sha256=digest, key=key
        )
        if MODE == "incident":
            current, race = compete(current)
        else:
            put("current.json", json.dumps(current).encode())
    check(json.loads(get("current.json")) == current, "pointer read-back")
    if report["matches"]:
        check(
            hashlib.sha256(get(current["key"])).hexdigest() == current["sha256"],
            "release read-back",
        )
    check(
        current["cents"] == (1800 if MODE == "mismatch" else 2400),
        "wrong visible total",
    )
    return {
        "decision": "published" if report["matches"] else "hold",
        "visible": current["cents"],
        **({"race": race} if MODE == "incident" else {}),
    }


if __name__ == "__main__":
    check(
        {n for _, n in socket.if_nameindex()} == {"lo"} and ROOT == Path.cwd(),
        "isolated launcher required",
    )
    task = sys.argv[1]
    result = {"bronze": bronze, "silver": silver, "verify": verify, "release": release}[
        task
    ]()
    (ROOT / (task + ".json")).write_text(json.dumps(result))
