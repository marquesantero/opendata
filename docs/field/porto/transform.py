"""Each executor reads one bronze partition from the private S3 service."""

import json
import os
from pathlib import Path
import socket

from pyspark.sql import SparkSession


def record_read(context, partition, data):
    import time

    root = Path(os.environ["HOME"])
    trace = dict(
        partition=partition,
        worker=os.getsid(0),
        attempt=context.attemptNumber(),
        events=len(data.splitlines()),
    )
    marker = root / f"read-{context.taskAttemptId()}"
    marker.write_text(json.dumps(trace))
    marker.rename(marker.with_suffix(".json"))
    # Keep the surviving core busy until Spark retries the other partition.
    deadline = time.monotonic() + 70
    while len(list(root.glob("read-*.json"))) < 3:
        if time.monotonic() > deadline:
            raise TimeoutError("No retry observed after worker loss")
        time.sleep(0.15)


def recovery_proof():
    root = Path(os.environ["HOME"])
    attempts = sorted(
        (json.loads(path.read_text()) for path in root.glob("read-*.json")),
        key=lambda row: row["attempt"],
    )
    if (
        not (root / "worker-lost").exists()
        or [r["attempt"] for r in attempts] != [0, 0, 1]
        or len({r["worker"] for r in attempts}) != 3
        or {r["partition"] for r in attempts[:2]} != {0, 1}
    ):
        raise RuntimeError("Expected one task retry on a replacement worker")
    counts = [sum(r["partition"] == i for r in attempts) for i in (0, 1)]
    observed = sum(r["events"] for r in attempts)
    lost = attempts[-1]["partition"]
    if observed != 6 + [4, 2][lost]:
        raise RuntimeError("Unexpected reread cost")
    return dict(
        partition=lost, reads=counts, events_read=observed, retries=1, workers_seen=3
    )


def read_partition(ids):
    from pyspark import BarrierTaskContext, TaskContext
    import boto3
    from botocore.config import Config

    client = boto3.client(
        "s3",
        endpoint_url="http://127.0.0.1:8333",
        region_name="us-east-1",
        config=Config(s3={"addressing_style": "path"}),
    )
    incident = os.environ["PORTO_MODE"] == "incident"
    if incident:
        context = TaskContext.get()
        address = str(os.getsid(0))
    else:
        context = BarrierTaskContext.get()
        # Two single-core executors must be available simultaneously.
        address = context.getTaskInfos()[context.partitionId()].address
        context.barrier()
    for i in ids:
        data = client.get_object(Bucket="porto-giro", Key=f"bronze/p{i}.jsonl")[
            "Body"
        ].read()
        if incident:
            record_read(context, i, data)
        for line in data.splitlines():
            row = json.loads(line)
            yield (
                row["trip"],
                int(row["version"]),
                row["state"],
                int(row["cents"]),
                row["offset"],
                i,
                address,
            )


def main():
    if {name for _, name in socket.if_nameindex()} != {"lo"}:
        raise RuntimeError("Use the isolated launcher")
    spark = (
        SparkSession.builder.appName("Porto-Giro")
        .config("spark.sql.shuffle.partitions", "2")
        .config("spark.cores.max", "2")
        .config("spark.scheduler.barrier.maxConcurrentTasksCheck.interval", "2s")
        .config("spark.scheduler.barrier.maxConcurrentTasksCheck.maxFailures", "10")
        .config("spark.sql.adaptive.enabled", "false")
        .getOrCreate()
    )
    try:
        sc = spark.sparkContext
        if sc.master != "spark://127.0.0.1:7077":
            raise RuntimeError("Expected the Porto standalone master")
        source = sc.parallelize([0, 1], 2)
        incident = os.environ["PORTO_MODE"] == "incident"
        # A barrier stage would have to replay the whole group.
        rdd = (source if incident else source.barrier()).mapPartitions(read_partition)
        raw = spark.createDataFrame(
            rdd,
            "trip string, version int, state string, cents long, pos int, shard int, executor string",
        ).cache()
        rows = raw.collect()
        if (
            len(rows) != 6
            or len({r.executor for r in rows}) != 2
            or len({(r.shard, r.pos) for r in rows}) != 6
        ):
            raise RuntimeError("Expected six distinct positions across two executors")
        raw.createOrReplaceTempView("events")
        if spark.sql("""SELECT trip,version FROM events GROUP BY trip,version
                        HAVING count(DISTINCT struct(state,cents)) > 1""").take(1):
            raise RuntimeError(
                "Conflicting version. Do not select a winner by arrival time."
            )
        result = spark.sql("""
           WITH versions AS (SELECT DISTINCT trip,version,state,cents FROM events),
           ranked AS (SELECT *, row_number() OVER (PARTITION BY trip ORDER BY version DESC) rn FROM versions)
           SELECT trip,cents FROM ranked WHERE rn=1 AND state='CLOSED' ORDER BY trip
        """)
        # Only the two-row release is compacted into one file for the Kubernetes check.
        target = str(Path(os.environ["HOME"]) / "silver")
        result.coalesce(1).write.mode("errorifexists").parquet(target)
        totals = [
            [r.trip, r.cents]
            for r in spark.read.parquet(target).orderBy("trip").collect()
        ]
        if totals != [["A7", 1200], ["B8", 1200]]:
            raise RuntimeError("Incorrect release")
        proof = dict(
            rows=totals,
            input=len(rows),
            executors=len({r.executor for r in rows}),
            versions=len({(r.trip, r.version) for r in rows}),
        )
        if incident:
            proof["recovery"] = recovery_proof()
        (Path(os.environ["HOME"]) / "spark.json").write_text(json.dumps(proof))
    finally:
        spark.stop()


if __name__ == "__main__":
    main()
