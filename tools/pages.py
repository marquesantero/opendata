"""Build the public course platform and preserve the engineering portal."""
import argparse
import io
import json
from pathlib import Path
import re
import subprocess
import tarfile
import tempfile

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


def export(folder, revision, *, reference=False):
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
    if reference:
        html = html.replace(b"<head>", b'<head><meta name="robots" content="noindex">', 1)
        html = html.replace(b"https://marquesantero.github.io/opendata/", b"https://marquesantero.github.io/opendata/rc/")
        (folder / "navegacao.html").write_bytes(html)
    if revision != STABLE:
        relative = "../" if reference else "./"
        html = html.replace(b'<html lang="pt-BR">', f'<html lang="pt-BR" data-platform="{relative}">'.encode(), 1)
        (folder / "navegacao.html").write_bytes(html)
    (folder / "index.html").write_bytes(html)
    for lang in ("python", "sql"):
        if not (folder / lang / "runtime.js").stat().st_size:
            raise ValueError("Missing runtime")


def platform(folder, revision, origin):
    # Run the compiler on the same Git tree as the reference portal, never on local drafts.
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
                html = data.decode().replace('<html lang="pt-BR">', '<html lang="pt-BR" data-portal="navegacao.html">')
                html = html.replace("<title>Open Data</title>", f"""<title>Open Data</title>
<meta name="description" content="Cursos gratuitos de lógica, Python e engenharia de dados. Pratique no navegador em português e inglês.">
<meta property="og:title" content="Open Data">
<meta property="og:url" content="{origin}">
<meta property="og:image" content="{origin}assets/open-data.png">""")
                data = html.encode()
                check(Path("navegacao.html"), data)
            else:
                check(name, data)
                if (folder / name).exists() and (folder / name).read_bytes() != data:
                    raise ValueError(f"Conflicting portal asset: {name}")
            if name.name in {"draft.mjs", "gallery.mjs", "demo.json", "examples.json"}:
                raise ValueError(f"Unexpected preview asset: {name}")
            if name.name == "index.json" and "tracking" in json.loads(data):
                raise ValueError(f"Tracking in visitor package: {name}")
            (folder / name).parent.mkdir(parents=True, exist_ok=True)
            (folder / name).write_bytes(data)
    shortcut = folder / "cursos"
    shortcut.mkdir()
    (shortcut / "index.html").write_text(
        '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Cursos · Open Data</title>'
        '<meta http-equiv="refresh" content="0;url=../#/pt/courses"><a href="../#/pt/courses">Cursos</a></html>')


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("destination", type=Path)
    parser.add_argument("--staged", action="store_true", help="Local rehearsal using the Git index")
    parser.add_argument("--intentus", action="store_true", help="Package the Intentus Hosting site")
    args = parser.parse_args()
    args.destination.mkdir(exist_ok=False)
    rev = (git("write-tree") if args.staged else git("rev-parse", "HEAD")).decode().strip()
    export(args.destination, rev)
    origin = "https://marquesantero.github.io/opendata/"
    if args.intentus:
        reference = args.destination / "navegacao.html"
        reference.write_text(reference.read_text().replace(origin, "https://opendata.intentus.dev/"))
        origin = "https://opendata.intentus.dev/"
    else:
        export(args.destination / "rc", rev, reference=True)
        export(args.destination / "anterior", STABLE)
    platform(args.destination, rev, origin)
    print("Visitor site OK ·", origin, rev)
