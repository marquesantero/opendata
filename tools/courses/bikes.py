"""Build both deterministic D01–D12 kits and verify course examples locally."""
import argparse
from contextlib import redirect_stdout
from io import StringIO
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
COURSE = Path("applied-python-data/2026.12")
FILES = ("requirements.txt", "collect.py", "tables.py", "storage.py", "scale.py",
         "stations.sql", "audit.sql", "history.csv", "pages.json", "network.py", "verify.py")


def package(path, language):
    source = HERE/"bikes"
    files = {name: source/name for name in FILES}
    files.update({"README.md": source/(language+".md"), "LICENSE": ROOT/"LICENSE"})
    with ZipFile(path, "w") as archive:
        for name, src in files.items():
            archive.writestr(ZipInfo(name), src.read_bytes(), compress_type=ZIP_DEFLATED)


def check_programs():
    answers = json.loads((HERE/"bike-solutions.json").read_text(encoding="utf-8"))
    folder = ROOT/"courses"/COURSE
    course = json.loads((folder/"course.json").read_text(encoding="utf-8"))
    assert len(course["chapters"]) == 12 and course["minutes"] == 3240
    count = 0
    for unit in course["units"]:
        path = folder/unit["id"]/"blocks.json"
        blocks = json.loads(path.read_text(encoding="utf-8"))
        for name, b in blocks.items():
            if b["type"] != "python":
                continue
            program = answers.pop(unit["id"]+"/"+name)
            for lang in ("pt", "en"):
                for case in b["scenarios"]:
                    inputs = dict(zip(b["inputs"][lang], case["values"]))
                    out = StringIO()
                    with redirect_stdout(out):
                        exec(program, inputs)
                    assert out.getvalue().strip() == case["expected"][lang], (path, case)
                    count += 1
    assert count == 160 and not answers
    print("D01–D12 · 160 PT/EN · OK")


def exercise(extended):
    check_programs()
    with TemporaryDirectory() as tmp:
        for lang in ("pt", "en"):
            path = Path(tmp)/(lang+".zip")
            package(path, lang)
            copy = path.with_suffix(".copy")
            package(copy, lang)
            assert path.read_bytes() == copy.read_bytes()
            folder = Path(tmp)/lang
            with ZipFile(path) as archive:
                archive.extractall(folder)
            def run(*args, fail=False):
                result = subprocess.run([sys.executable, "-B", *args], cwd=folder,
                                        capture_output=True, text=True, timeout=60)
                if fail:
                    assert result.returncode and "MemoryError: budget" in result.stderr
                elif result.returncode:
                    raise RuntimeError(result.stderr)
                return result.stdout
            run("collect.py")
            run("scale.py")
            run("scale.py", "--rows", "100003")
            run("scale.py", "--budget", "1", fail=True)
            if extended:
                run("tables.py")
                run("storage.py")
                run("network.py", "2")
                assert "STOP" in run("network.py", "3", "--interrupt")
                run("network.py", "3")
                run("network.py", "4")
                print(run("verify.py").strip())
            print(lang, path.stat().st_size, "bytes · OK")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--build", type=Path)
    parser.add_argument("--extended", action="store_true")
    args = parser.parse_args()
    if args.build:
        for lang in ("pt", "en"):
            package(args.build/lang/COURSE/"bikes.zip", lang)
    else:
        exercise(args.extended)
