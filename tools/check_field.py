"""Independent contract checks for the Giro workshop. No solution in the student ZIP."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]


def reconcile(events, bank):
    receipts = dict(bank)
    if len(receipts) != len(bank):
        raise ValueError("duplicate")
    seen, latest = {}, {}
    for trip, version, state, amount in events:
        if state not in ("VOID", "CLOSED"):
            raise ValueError(state)
        if seen.setdefault((trip, version), (state, amount)) != (state, amount):
            raise ValueError(trip)
        latest[trip] = max(version, latest.get(trip, 0))
    active = {k: seen[k, v][1] for k, v in latest.items() if seen[k, v][0] == "CLOSED"}
    diff = sorted(k for k in active.keys() | receipts.keys() if active.get(k) != receipts.get(k))
    return ("hold" if diff else "publish", sum(active.values()), diff)


def test():
    with tempfile.TemporaryDirectory() as work:
        root = Path(work)
        for source in (ROOT / "docs/field").iterdir():
            if source.is_file():
                shutil.copy(source, root)

        def run(*args, error=False):
            p = subprocess.run([sys.executable, *args], cwd=root, text=True, capture_output=True)
            assert p.returncode == int(error), p.stderr
            return p.stdout

        assert run("acceptance.py", error=True).count("REVIEW") == 10
        import inspect
        (root / "submission.py").write_text(inspect.getsource(reconcile))
        assert run("acceptance.py").count("OK") == 10
        assert run("warehouse.py", "--fail", error=True).strip() == "ROLLED BACK 0"
        for count in (5, 0):
            assert json.loads(run("warehouse.py")) == dict(inserted=count, active_cents=2400)
        csv = root / "trips.csv"
        original = csv.read_text()
        csv.write_text(original + "B8,1,CLOSED,1250\n")
        run("warehouse.py", error=True)
        csv.write_text(original)
        assert json.loads(run("warehouse.py"))["active_cents"] == 2400
        print("Giro · clean, replay, conflict, rollback and 10 acceptance cases OK")


if __name__ == "__main__":
    test()
