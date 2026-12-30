"""Build the single public application from a committed or staged tree."""
import argparse
import io
import json
from pathlib import Path
import re
import subprocess
import tarfile
import tempfile

ROOT = Path(__file__).resolve().parents[1]
PRIVATE = re.compile(rb"opendataacademy|firestore\.googleapis\.com|firebasedataconnect\.googleapis\.com|"
                     rb"identitytoolkit\.googleapis\.com|AIza[\w-]{35}|-----BEGIN (?:RSA |EC )?PRIVATE KEY-----")
BLOCKED = {"pilot.js", "pilot.css", "pilot-window.txt", "firebase.json", "node_modules",
           "__pycache__", "rc", "anterior", "navegacao.html", "portal.js", "credentials.json", "service-account.json"}


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT)


def check(name, data):
    if (any(part.startswith(".") or part in BLOCKED for part in name.parts)
            or name.suffix.lower() in {".pem", ".key", ".log", ".pyc", ".env", ".p12"}
            or (name.name == "index.html" and name != Path("index.html"))
            or name.parts[0] in {"portal", "workshops", "fixtures"}
            or name == Path("framework/workshop.mjs")
            or name.is_absolute() or PRIVATE.search(data)):
        raise ValueError(f"Review before publishing: {name}")
    if name.as_posix() == "index.html":
        expected = b"connect-src 'self' blob: https://servicodados.ibge.gov.br https://api.worldbank.org;"
        if expected not in data or b'content="no-referrer"' not in data:
            raise ValueError("Review browser privacy policy")


def platform(folder, revision, origin):
    # Only the compiler output ships. Reference pages and tests stay in the checkout.
    with tempfile.TemporaryDirectory() as temp:
        root = Path(temp)
        data = git("archive", revision, "courses", "docs", "framework", "library", "tools/courses", "LICENSE")
        with tarfile.open(fileobj=io.BytesIO(data)) as archive:
            for item in archive:
                if item.isdir():
                    continue
                name = Path(item.name)
                if not item.isfile() or name.is_absolute() or ".." in name.parts:
                    raise ValueError("Unexpected build input")
                path = root / name
                path.parent.mkdir(exist_ok=True, parents=True)
                path.write_bytes(archive.extractfile(item).read())
        site = root / "public"
        subprocess.run(["node", "tools/courses/build.mjs", str(site), "--public"], cwd=root, check=True)
        if b"authorPreview=false" not in (site / "hashes.js").read_bytes():
            raise ValueError("Author mode must be disabled")
        for path in site.rglob("*"):
            if path.is_dir():
                continue
            name = path.relative_to(site)
            data = path.read_bytes()
            if name == Path("index.html"):
                html = data.decode()
                html = html.replace("<title>Open Data</title>", f"""<title>Open Data</title>
<meta name="description" content="Learn programming logic, Python, and data engineering for free. Practice in your browser in English or Portuguese.">
<meta property="og:title" content="Open Data">
<meta property="og:url" content="{origin}">
<meta property="og:image" content="{origin}assets/open-data.png">""")
                data = html.encode()
            check(name, data)
            if name.name in {"draft.mjs", "gallery.mjs", "demo.json", "examples.json"}:
                raise ValueError(f"Unexpected preview asset: {name}")
            if name.name == "index.json" and "tracking" in json.loads(data):
                raise ValueError(f"Tracking in visitor package: {name}")
            (folder / name).parent.mkdir(parents=True, exist_ok=True)
            (folder / name).write_bytes(data)
    for language in ("python", "sql"):
        if not (folder / language / "runtime.js").stat().st_size:
            raise ValueError("Missing runtime")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("destination", type=Path)
    parser.add_argument("--staged", action="store_true", help="Local rehearsal using the Git index")
    parser.add_argument("--intentus", action="store_true", help="Package the Intentus Hosting site")
    args = parser.parse_args()
    args.destination.mkdir(exist_ok=False)
    rev = (git("write-tree") if args.staged else git("rev-parse", "HEAD")).decode().strip()
    origin = "https://opendata.intentus.dev/" if args.intentus else "https://marquesantero.github.io/opendata/"
    platform(args.destination, rev, origin)
    print("Visitor site OK ·", origin, rev)
