"""Run the tiny kit with no site packages or network services."""
import argparse
import csv
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
from zipfile import ZipFile

FIELD = Path(__file__).resolve().parents[1] / "docs/field"
NAMES = ("LICENSE", "practice.py", "warehouse.py", "trips.csv", "bank.csv",
         "porto/corrections.csv", "light/mismatch.csv")


def check(folder, archive, lang, shells):
    files = {name: (FIELD/name).read_bytes() for name in NAMES}
    files["README.md"] = (FIELD/"light"/(lang + ".md")).read_bytes()
    if archive:
        assert archive.stat().st_size < 16 * 1024
        with ZipFile(archive) as kit:
            assert sorted(kit.namelist()) == sorted(files)
            for name, content in files.items():
                assert kit.read(name) == content, name
            kit.extractall(folder)
    else:
        for name, content in files.items():
            (folder/name).parent.mkdir(exist_ok=True, parents=True)
            (folder/name).write_bytes(content)
    # Compare to evidence from the real Airflow run, not to the simulator.
    cycles = json.loads((FIELD/"porto/continuous.json").read_text())["airflow"]["cycles"]
    mismatch = json.loads((FIELD/"porto/mismatch.json").read_text())["verify"]["rows"]
    with (folder/"light/mismatch.csv").open() as raw:
        assert [[row["trip"], int(row["cents"])] for row in csv.DictReader(raw)] == mismatch

    def run(*args, fail=False):
        proc = subprocess.run([sys.executable, "-B", "-S", "practice.py", *args],
                              capture_output=True, text=True, cwd=folder, timeout=15)
        assert bool(proc.returncode) == fail, proc.stderr
        return proc.stderr if fail else proc.stdout.strip().splitlines()

    expected = ["GIRO rollback 0", "GIRO inserted 5 replay 0", "GIRO cents 2400 bank 2400 publish"]
    for i, cycle in enumerate(cycles, 1):
        a, b = cycle["next"]
        expected.append(f'PORTO {i} events {cycle["events"]} next {a} {b} cents {cycle["cents"]}')
    expected.append("PORTO original-bank differences B8")
    for ending in (b"\n", b"\r\n"):
        for name, raw in files.items():
            if name.endswith(".csv"):
                (folder/name).write_bytes(raw.replace(b"\r\n", b"\n").replace(b"\n", ending))
        assert run() == expected
        assert run("--mismatch") == expected[:2] + [
            "GIRO cents 2400 bank 2400 hold A7 B8", *expected[3:-1],
            "PORTO original-bank differences A7 B8"]
    if shells:
        for cmd in (["pwsh", "-NoProfile", "-NonInteractive", "-Command", "python practice.py"],
                    ["zsh", "-f", "-c", "python3 practice.py"]):
            if not shutil.which(cmd[0]):
                raise SystemExit("Missing shell: " + cmd[0])
            output = subprocess.check_output(cmd, text=True, cwd=folder, timeout=20)
            assert output.strip().splitlines() == expected
            print(cmd[0], sys.platform, "OK")
    corrections = folder/"porto/corrections.csv"
    corrections.write_text(corrections.read_text().replace("950", "850"))
    assert run()[-2] == "PORTO 3 events 2 next 4 4 cents 2050"
    corrections.write_text(corrections.read_text().rstrip() + "\nB8,2,CLOSED,777\n")
    assert "ValueError: conflict" in run(fail=True)
    assert not list(folder.rglob("*.sqlite"))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--zip", type=Path)
    parser.add_argument("--lang", choices=("PT", "EN"), default="PT")
    parser.add_argument("--shells", action="store_true")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix="Giro e Porto · prática ") as work:
        check(Path(work), args.zip, args.lang, args.shells)
    print("Lightweight lab · SQLite, rollback, replay, mismatch, offsets, corrections, LF and CRLF OK")
