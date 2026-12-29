"""Run the commands shipped with F09 twice in disposable directories."""
from io import BytesIO
import json
import os
from pathlib import Path
import re
import shlex
import subprocess
import sys
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from terminal import kit


def verify(folder, content):
    with ZipFile(BytesIO(content)) as files:
        assert files.testzip() is None
        files.extractall(folder)
    guide = (folder / "README.md").read_text(encoding="utf-8")
    win = os.name == "nt"
    block = "powershell" if win else "sh"
    commands = re.search(r"```"+block+r"\n(.*?)\n```", guide, re.S).group(1)
    env = {k: v for k, v in os.environ.items() if not k.startswith(("PYTHON", "PIP_", "VIRTUAL_ENV"))}
    env.update(PIP_CONFIG_FILE=os.devnull, PIP_NO_INDEX="1", PIP_DISABLE_PIP_VERSION_CHECK="1", PIP_NO_CACHE_DIR="1")

    def run(line, success=True):
        args = shlex.split(line, posix=not win)
        if args[0] in ("python3", "py"):
            args = [sys.executable]+args[2 if win else 1:]
        dest = None
        if ">" in args:
            assert args[-2:] == [">", "versions.txt"]
            dest = folder / args.pop()
            args.pop()
        proc = subprocess.run(args, cwd=folder, env=env, text=True, capture_output=True, timeout=90)
        assert (proc.returncode == 0) == success, (args, proc.stdout, proc.stderr)
        if dest:
            dest.write_text(proc.stdout, encoding="utf-8")
        return proc.stdout if success else proc.stderr

    for line in commands.splitlines():
        output = run(line)
        if line.endswith(".py"):
            assert output.strip().endswith("OK") and ".venv" in output
        if line.endswith("-m pip --version"):
            assert ".venv" in output
    assert (folder/"versions.txt").read_text().strip() == "od-fares==1.0.0"
    expected = {"bookings": 3, "people": 11, "trips": 3}
    assert json.loads(output) == json.loads((folder/"report.json").read_text()) == expected
    memory = run(line.replace("-m counter", "memory.py")).splitlines()
    assert len(memory) == 4
    for row, (size, mode, reads) in zip(memory, [
        (1000, "list", 1000), (1000, "iter", 6), (100000, "list", 100000), (100000, "iter", 6)
    ]):
        output, peak = row.rsplit(" ", 1)
        assert output == f"{size} {mode} [3, 6] {reads}" and int(peak) > 0
    assert "No module named counters" in run(line+"s", success=False)
    (folder/"seats.txt").write_text("6\n")
    expected["trips"] = 2
    assert json.loads(run(line)) == json.loads((folder/"report.json").read_text()) == expected


for lang in ("pt", "en"):
    bundle = kit(lang)
    assert bundle == kit(lang) and len(bundle) < 32000
    for attempt in range(2):
        with TemporaryDirectory(prefix="Open Data F09 ") as root:
            verify(Path(root), bundle)
    print(f"F09 · {lang} · {len(bundle)} bytes · 2 clean environments, offline install, import failure and capacity change OK")
