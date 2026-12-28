"""Lint changed files by default. CI checks the entire tracked source tree."""
import argparse
import os
from pathlib import Path
import subprocess

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
BUNDLES = {f"docs/{lang}/{file}.js" for lang in ("python", "sql") for file in ("editor", "runtime")}


def paths(*args):
    result = subprocess.check_output(["git", *args, "-z", "--", "docs", "tools", "framework"], cwd=ROOT)
    return set(os.fsdecode(p) for p in result.split(b"\0") if p)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--all", action="store_true")
    args = parser.parse_args()
    files = paths("ls-files", "--cached", "--others", "--exclude-standard") if args.all else (
        paths("diff", "--name-only", "--diff-filter=ACMR", "HEAD") |
        paths("ls-files", "--others", "--exclude-standard"))
    if not args.all and any(Path(f).parent == Path("tools/lint") and (ROOT/f).is_file() for f in files):
        files = paths("ls-files", "--cached", "--others", "--exclude-standard")
    source = sorted(f for f in files - BUNDLES if (ROOT/f).is_file() and not (ROOT/f).is_symlink())
    py = [f for f in source if f.endswith(".py")]
    js = [f for f in source if f.endswith((".js", ".cjs", ".mjs"))]
    ruff = ROOT / ".venv/lint" / ("Scripts/ruff.exe" if os.name == "nt" else "bin/ruff")
    eslint = HERE / "node_modules/eslint/bin/eslint.js"
    if (py and not ruff.exists()) or (js and not eslint.exists()):
        raise SystemExit("Run make lint-setup first.")
    print(f"Lint · {len(py)} Python · {len(js)} JavaScript", flush=True)
    checks = [([ruff, "check", "--config", HERE/"ruff.toml"], py),
              (["node", eslint, "--config", HERE/"eslint.config.mjs"], js)]
    failed = False
    for command, names in checks:
        if names and subprocess.run([*command, *names], cwd=ROOT).returncode:
            failed = True
    raise SystemExit(int(failed))


if __name__ == "__main__":
    main()
