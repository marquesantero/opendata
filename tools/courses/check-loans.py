"""Replay only the repository's trusted P12 fixtures in fresh, separate directories."""
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
ANSWERS = json.loads((HERE / "foundation-solutions.json").read_text(encoding="utf-8"))


def check_handoff(source, destination, lang):
    policy = destination / "policy.py"
    reader = destination / "reader.py"
    for name, text in source.items():
        (destination / name).write_text(text, encoding="utf-8")
    original = reader.read_bytes()

    def run(*args, fails=False):
        proc = subprocess.run([sys.executable, "-B", *args], cwd=destination, timeout=15,
                              env=None, capture_output=True, text=True)
        assert bool(proc.returncode) == fails, (proc.stdout, proc.stderr)
        return proc.stderr

    name = "LIMITE" if lang == "pt" else "LIMIT"
    for cap, refused in [(1, [2, 4, 6]), (2, [2, 6])]:
        if cap == 2:
            policy.write_text(policy.read_text().replace(f"{name} = 1", f"{name} = 2"))
        assert "Ran 4 tests" in run("-m", "unittest", "-v")
        run("main.py")
        report = json.loads((destination / "report.json").read_text())
        assert report == {"active": {"A": cap, "B": 0}, "rejected": refused}
        assert reader.read_bytes() == original
    # The supplied regression suite must notice an accidental extra renewal.
    policy.write_text(policy.read_text().replace("n < ", "n <= "))
    assert "AssertionError" in run("-m", "unittest", fails=True)


for language in ("pt", "en"):
    template = json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e",
         "import {loanKit} from './loans.mjs';console.log(JSON.stringify(loanKit(process.argv[1])))", language],
        cwd=HERE))
    starter = template["base"]
    assert set(starter) == {"README.md", "LICENSE", "events.csv", "test_loans.py"}
    project = {**starter, **template["support"], "rules.py": ANSWERS["P12/loans"][language]+"\n"}
    if len(sys.argv) > 1:
        for kind, expected in [("project", project), ("starter", starter)]:
            with ZipFile(Path(sys.argv[1])/f"{language}-{kind}.zip") as download:
                assert download.testzip() is None
                assert {name: download.read(name).decode() for name in download.namelist()} == expected
    with TemporaryDirectory(prefix="Library P12 ") as folder:
        check_handoff(project, Path(folder), language)
    print(f"P12 · {language} · fresh directory, independent reader, two limits and faulty policy detected")
