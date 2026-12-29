"""Build the F09 kit with a small pure Python wheel, without pip or a network."""
from base64 import urlsafe_b64encode
from hashlib import sha256
from io import BytesIO
from pathlib import Path
import sys
from zipfile import ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[2]
MODULE = """def passengers(rows):
    return sum(int(row["n"]) for row in rows)
"""
POLICY = """from math import ceil


def trips(people, seats):
    if seats <= 0:
        raise ValueError(seats)
    return ceil(people / seats)
"""
MAIN = '''import csv
import json
from pathlib import Path

from od_fares import passengers
from .policy import trips


def main():
    root = Path(__file__).resolve().parent.parent
    with (root / "A.csv").open(encoding="utf-8", newline="") as file:
        rows = list(csv.DictReader(file))
    people = passengers(rows)
    seats = int((root / "seats.txt").read_text(encoding="utf-8"))
    report = {"bookings": len(rows), "people": people, "trips": trips(people, seats)}
    text = json.dumps(report, indent=2)
    (root / "report.json").write_text(text + "\\n", encoding="utf-8")
    print(text)


if __name__ == "__main__":
    main()
'''
DIAG = """import sys

print(sys.executable)
print(sys.version)
print(sys.prefix)
print(sys.base_prefix)
if sys.prefix == sys.base_prefix or sys.version_info[:2] < (3, 10):
    raise SystemExit(1)
print("OK")
"""


def archive(files):
    out = BytesIO()
    with ZipFile(out, "w") as dest:
        for name, data in files.items():
            dest.writestr(ZipInfo(name), data)
    return out.getvalue()


def wheel():
    meta = "od_fares-1.0.0.dist-info/"
    parts = {
        "od_fares.py": MODULE,
        meta+"METADATA": "Metadata-Version: 2.1\nName: od-fares\nVersion: 1.0.0\nRequires-Python: >=3.10\nLicense: MIT\n\n",
        meta+"WHEEL": "Wheel-Version: 1.0\nGenerator: OpenData\nRoot-Is-Purelib: true\nTag: py3-none-any\n",
    }
    rows = []
    for name, data in parts.items():
        raw = data.encode()
        checksum = urlsafe_b64encode(sha256(raw).digest()).decode().rstrip("=")
        rows.append(f"{name},sha256={checksum},{len(raw)}")
    parts[meta+"RECORD"] = "\n".join(rows+[meta+"RECORD,,", ""])
    return archive(parts)


def commands(lang, win):
    python = r".\.venv\Scripts\python.exe" if win else ".venv/bin/python"
    host = "py -3" if win else "python3"
    diag = "diagnostico.py" if lang == "pt" else "diagnose.py"
    return "\n".join([
        f"{host} --version",
        f"{host} -m venv .venv",
        f"{python} {diag}",
        f"{python} -m pip --version",
        f"{python} -m pip install --no-index --find-links wheels -r requirements.txt",
        f"{python} -m pip check",
        f"{python} -m pip freeze > versions.txt",
        f"{python} -m counter",
    ])


def kit(lang):
    guide = Path(__file__).with_name("terminal-"+lang+".md").read_text(encoding="utf-8")
    for tag, win in [("POSIX", False), ("WINDOWS", True)]:
        guide = guide.replace("{{"+tag+"}}", commands(lang, win))
    return archive({
        "README.md": guide,
        "LICENSE": (ROOT/"LICENSE").read_bytes(),
        "counter/__init__.py": "",
        "counter/__main__.py": MAIN,
        "counter/policy.py": POLICY,
        "diagnostico.py" if lang == "pt" else "diagnose.py": DIAG,
        "A.csv": 'id,name,n\r\n007,"Lee, Jo",2\r\n008,Zoë,5\r\n009,Ana,4\r\n',
        "memory.py": Path(__file__).with_name("terminal-memory.py").read_bytes(),
        "seats.txt": "5\n",
        "requirements.txt": "od-fares==1.0.0\n",
        "wheels/od_fares-1.0.0-py3-none-any.whl": wheel(),
        "source/od_fares.py": MODULE,
    })


if __name__ == "__main__":
    for code in ("pt", "en"):
        folder = Path(sys.argv[1])/code/"python-foundations"/"2026.12"
        (folder/f"terminal-{code}.zip").write_bytes(kit(code))
