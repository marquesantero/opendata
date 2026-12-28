"""Reconcile the lab's single writer against a retained, quiescent Kafka log."""

from copy import deepcopy
import json
from pathlib import Path
from confluent_kafka import TopicPartition

from stages import BUCKET, check, committed

KEY = "projection.json"


def compare(rebuilt, candidate):
    """Include canceled rides, versions and states. A matching sum is insufficient."""
    check(rebuilt["next"] == candidate["next"], "checkpoint boundary mismatch")
    left, right = rebuilt["rides"], candidate["rides"]
    return sorted(k for k in left.keys() | right.keys() if left.get(k) != right.get(k))


def active(rides):
    return {k: value for k, (_, state, value) in rides.items() if state == "CLOSED"}


def repair(c, s3, partitions, initial, etag, state, read_range):
    receipt = json.loads(Path("interrupted.json").read_text())
    target = state["next"]
    check(
        initial == [4, 2] and target == [4, 4],
        "unexpected gap; stop without committing",
    )
    check(receipt["etag"] == etag, "checkpoint changed after interruption")
    bounds = [c.get_watermark_offsets(tp, timeout=10) for tp in partitions]
    check(bounds == [(0, n) for n in target], "requires the full, unchanged lab log")

    # Replay into an empty, disposable projection, never into the stored one.
    rebuilt = {"rides": {}, "next": target.copy()}
    read_range(c, [0, 0], target, rebuilt)
    verified = active(rebuilt["rides"])
    check(verified == {"A7": 1200, "B8": 950}, "unexpected amounts")

    # Negative control: put the same total on the wrong rides in memory only.
    wrong = deepcopy(rebuilt)
    wrong["rides"]["A7"][2] -= 100
    wrong["rides"]["B8"][2] += 100
    rejected = compare(rebuilt, wrong)
    check(rejected == ["A7", "B8"], "negative control failed")
    check(not compare(rebuilt, state), "checkpoint does not match replay")
    check(
        [x.offset for x in committed(c, partitions)] == initial,
        "group moved while validating",
    )

    def unchanged():
        obj = s3.get_object(Bucket=BUCKET, Key=KEY)
        check(
            obj["ETag"] == etag and json.loads(obj["Body"].read()) == rebuilt,
            "checkpoint changed during recovery",
        )

    unchanged()
    updated = sum(receipt["before"].get(k) != v for k, v in rebuilt["rides"].items())
    check(
        updated == 1 and rebuilt["rides"]["B8"] == [2, "CLOSED", 950],
        "unexpected changes",
    )
    # Only the missing Kafka confirmation is repaired.
    c.commit(
        offsets=[
            TopicPartition("rides", p, n)
            for p, n in enumerate(target)
            if n != initial[p]
        ],
        asynchronous=False,
    )
    final = [x.offset for x in committed(c, partitions)]
    check(final == target, "commit not confirmed")
    unchanged()
    evidence = dict(
        kafka_before=initial,
        checkpoint=target,
        kafka_after=final,
        replayed=sum(high - low for low, high in bounds),
        actual=verified,
        control=active(wrong["rides"]),
        rejected=rejected,
        etag_preserved=True,
        version=rebuilt["rides"]["B8"][0],
    )
    Path("repair.json").write_text(json.dumps(evidence))
    report = dict(
        start=initial,
        next=final,
        events=sum(final) - sum(initial),
        changed=True,
        updated=updated,
        cents=sum(verified.values()),
    )
    Path("cycle-3.json").write_text(json.dumps(report))
