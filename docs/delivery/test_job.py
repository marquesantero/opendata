import shutil
import tempfile
import unittest
from pathlib import Path

from job import DAG, load, prepare, run, waves


class JobTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        for name in ("params.json", "events.jsonl"):
            shutil.copy(name, self.root)

    def test_graph(self):
        self.assertEqual(list(waves(DAG))[-2], ["apply", "audit"])
        with self.assertRaises(ValueError):
            list(waves({"A": ["B"], "B": ["A"]}))

    def test_recovery(self):
        for action, writes in zip(["before", "after", "resume", "resume"], [0, 1, 1, 1]):
            self.assertEqual(len(run(action, self.root)["editions"]), writes)
        one = run("status", self.root)["editions"]["v1"]
        both = run("backfill", self.root)
        self.assertEqual(both["editions"]["v1"], one)
        self.assertEqual(both["editions"]["v2"]["after_A"], 205)
        self.assertEqual(both["editions"]["v2"]["state"], one["state"])
        self.assertEqual(run("rollback", self.root)["active"], "v1")

    def test_stop(self):
        raw = Path("events.jsonl").read_text()
        params = load(Path("params.json"))
        with self.assertRaises(ValueError):
            prepare(raw, params, "v1", audit_ok=False)
        with self.assertRaises(ValueError):
            prepare(raw, dict(params, end="2026-02-03T10:28:00-03:00"), "v1")
        run("after", self.root)
        (self.root / "events.jsonl").write_text(raw + "\n")
        with self.assertRaises(ValueError):
            run("resume", self.root)


if __name__ == "__main__":
    unittest.main()
