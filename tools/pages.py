"""Assemble the stable portal and the guest-only release candidate for Pages."""
import argparse
import io
from pathlib import Path
import re
import subprocess
import tarfile

ROOT = Path(__file__).resolve().parents[1]
STABLE = "c8f4cbbacd2b35710be6283811207cf6e1a60368"
PRIVATE = re.compile(rb"opendataacademy|firestore\.googleapis\.com|firebasedataconnect\.googleapis\.com|"
                     rb"identitytoolkit\.googleapis\.com|AIza[\w-]{35}|-----BEGIN (?:RSA |EC )?PRIVATE KEY-----")
BLOCKED = {"pilot.js", "pilot.css", "pilot-window.txt", "firebase.json", "index.html", "node_modules",
           "__pycache__", "rc", "credentials.json", "service-account.json"}


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT)


def check(name, data):
    if (any(part.startswith(".") or part in BLOCKED for part in name.parts)
            or name.suffix.lower() in {".pem", ".key", ".log", ".pyc", ".env", ".p12"}
            or name.is_absolute() or PRIVATE.search(data)):
        raise ValueError(f"Review before publishing: {name}")
    if name.as_posix() == "navegacao.html":
        expected = b"connect-src 'self' blob: https://servicodados.ibge.gov.br https://api.worldbank.org;"
        if expected not in data or b'content="no-referrer"' not in data:
            raise ValueError("Review browser privacy policy")


def export(folder, revision):
    # Only committed blobs enter the deployment. Ignore local caches and test artifacts.
    with tarfile.open(fileobj=io.BytesIO(git("archive", revision + ":docs"))) as archive:
        for item in archive:
            if item.isdir():
                continue
            if not item.isfile():
                raise ValueError("Only regular files can be published")
            name = Path(item.name)
            data = archive.extractfile(item).read()
            check(name, data)
            target = folder / name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
    html = (folder / "navegacao.html").read_bytes()
    if revision != STABLE:
        html = html.replace(b"<head>", b'<head><meta name="robots" content="noindex">', 1)
        html = html.replace(b"https://marquesantero.github.io/opendata/", b"https://marquesantero.github.io/opendata/rc/")
        (folder / "navegacao.html").write_bytes(html)
    (folder / "index.html").write_bytes(html)
    for lang in ("python", "sql"):
        if not (folder / lang / "runtime.js").stat().st_size:
            raise ValueError("Missing runtime")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("destination", type=Path)
    parser.add_argument("--staged", action="store_true", help="Local rehearsal using the Git index")
    args = parser.parse_args()
    args.destination.mkdir(exist_ok=False)
    export(args.destination, STABLE)
    rev = git("write-tree").decode().strip() if args.staged else "HEAD"
    export(args.destination / "rc", rev)
    print("Pages OK · stable at root, visitor candidate at /rc/ ·", rev)
