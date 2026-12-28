"""Local regression checks using the kit's locked Kafka client, without any connection."""

from contextlib import chdir
from copy import deepcopy
from io import BytesIO
import json
from tempfile import TemporaryDirectory

import os
from pathlib import Path
import sys
from types import SimpleNamespace
from unittest.mock import Mock, patch

from confluent_kafka import KafkaError, KafkaException

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "docs/field/porto"))
with patch.dict(os.environ, PORTO_MODE="incident"):
    import stages
    import recovery


def check_reads(code, failures, expected_calls, recover, per_partition=False):
    consumer = Mock()
    error = KafkaError(code)
    failure = [SimpleNamespace(error=error)] if per_partition else KafkaException(error)
    positions = [
        SimpleNamespace(error=None, offset=4),
        SimpleNamespace(error=None, offset=2),
    ]
    consumer.committed.side_effect = [failure] * failures + [positions]
    with patch("time.sleep") as delay:
        try:
            assert stages.committed(consumer, [0, 1]) == positions
        except KafkaException as exc:
            assert not recover and exc.args[0].code() == code
        else:
            assert recover
    assert consumer.committed.call_count == expected_calls
    assert delay.call_count == expected_calls - 1
    consumer.commit.assert_not_called()


for transient in (
    KafkaError.NOT_COORDINATOR,
    KafkaError.COORDINATOR_LOAD_IN_PROGRESS,
    KafkaError.COORDINATOR_NOT_AVAILABLE,
):
    check_reads(transient, 2, 3, True)
    check_reads(transient, 2, 3, True, per_partition=True)
    check_reads(transient, 6, 5, False)

check_reads(KafkaError.GROUP_AUTHORIZATION_FAILED, 1, 1, False)
print("Porto · bounded coordinator recovery and immediate authorization failure OK")


def exercise_repair(fault):
    """Exercise pre-commit failures without modifying the real Kafka group or object."""
    actual = {
        "next": [4, 4],
        "rides": {
            "A7": [2, "CLOSED", 1200],
            "B8": [2, "CLOSED", 950],
            "C9": [2, "VOID", 0],
        },
    }
    before = deepcopy(actual["rides"])
    before["B8"] = [1, "CLOSED", 1200]
    Path("interrupted.json").write_text(json.dumps({"etag": "same", "before": before}))
    candidate = deepcopy(actual)
    if fault == "amount":
        candidate["rides"]["A7"][2] -= 100
        candidate["rides"]["B8"][2] += 100
    if fault == "version":
        candidate["rides"]["B8"][0] = 1
    if fault == "tombstone":
        del candidate["rides"]["C9"]
    client = Mock()
    client.get_watermark_offsets.side_effect = [
        (1 if fault == "retention" else 0, 4),
        (0, 4),
    ]
    store = Mock()

    def get_object(**kwargs):
        return {
            "ETag": "other" if fault == "object" else "same",
            "Body": BytesIO(json.dumps(actual).encode()),
        }

    store.get_object.side_effect = get_object

    def replay(c, start, end, rebuilt):
        assert start == [0, 0] and end == [4, 4] and not rebuilt["rides"]
        rebuilt["rides"] = deepcopy(actual["rides"])

    offsets = lambda values: [SimpleNamespace(offset=n) for n in values]
    responses = [offsets([4, 3] if fault == "group" else [4, 2]), offsets([4, 4])]
    with patch.object(recovery, "committed", side_effect=responses):
        try:
            recovery.repair(client, store, [0, 1], [4, 2], "same", candidate, replay)
        except RuntimeError as exc:
            assert fault and {
                "retention": "requires the full",
                "group": "group moved",
                "amount": "checkpoint does not match",
                "version": "checkpoint does not match",
                "tombstone": "checkpoint does not match",
                "object": "checkpoint changed during recovery",
            }[fault] in str(exc), exc
            client.commit.assert_not_called()
            assert not Path("repair.json").exists()
        else:
            assert not fault
            client.commit.assert_called_once()
            call = client.commit.call_args.kwargs
            assert call["asynchronous"] is False
            assert [(tp.partition, tp.offset) for tp in call["offsets"]] == [(1, 4)]
    store.put_object.assert_not_called()


for fault in ("retention", "group", "amount", "version", "tombstone", "object", None):
    with TemporaryDirectory() as tmp, chdir(tmp):
        exercise_repair(fault)
print(
    "Porto · recovery blocked before commit in six unsafe cases, P1-only commit on matching state OK"
)
