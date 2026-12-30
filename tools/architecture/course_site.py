"""Disposable build of the same course engine for isolated account rehearsals."""
from functools import lru_cache
from pathlib import Path
import hashlib
import json
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


@lru_cache(maxsize=1)
def build():
    temp = tempfile.TemporaryDirectory(prefix="academy-courses-")
    site = Path(temp.name) / "site"
    subprocess.run(["node", ROOT / "tools/courses/build.mjs", site], cwd=ROOT,
                   check=True, stdout=subprocess.DEVNULL, timeout=60)
    return temp, site


def asset(name):
    _, root = build()
    path = (root / name).resolve()
    if path.is_relative_to(root) and path.is_file():
        return path.read_bytes()
    return None


def pilot_entry():
    html = asset("index.html").decode()
    tag = '<script type="module" src="framework/app.mjs"></script>'
    if html.count(tag) != 1:
        raise ValueError("Course entry changed")
    return html.replace(tag, '<link rel="stylesheet" href="pilot.css">\n'
                        '<script type="module" src="pilot.js"></script>')


SYNC_EDITION = {
    "applied-python-data__2026_12": "cbbae23085ac72180b3170c03235e570f8764e1e1dca3406a44b55c3cedde0f0",
    "data-engineering__2026_12": "8787dc9ce8fa04bdbe8a6391cc22da1e9325611e346d87520f273b8744ec8f35",
    "logic__2026_12": "848b1ddb93434f1950224e84df2ad7e9370b3852cb7f6be6a63187269b7e22f0",
    "python-for-data__2026_12": "beea4746bdc3ec6924c0a70c7ac8a9c330fe12dcc161f1ca20fad37fa46cba8a",
    "python-foundations__2026_12": "973e2c63f2069ac54acdceb8e20c426e7bb4930119dbb9dc69dfb60a75e6280d",
}


# Stable slot order for the private sync protocol. Refuse a silent reorder within an edition.
def layouts():
    catalog = json.loads(asset("content/en/catalog.json"))
    scopes = {}
    for item in catalog:
        course, edition = item["id"], item["edition"]
        key = course + "__" + edition.replace(".", "_")
        pair = [json.loads(asset(f"content/{lang}/{course}/{edition}/index.json")) for lang in ("pt", "en")]
        def outline(index):
            rules = index["tracking"]["rules"]
            return [[u["progressKey"], u["id"], rules[u["progressKey"]]] for u in index["units"]]
        units = outline(pair[0])
        if units != outline(pair[1]):
            raise ValueError(f"Course tracking mismatch: {key}")
        slots = [[k, r["checks"], r["required"], list(r["drafts"]), bool(r.get("manual"))] for k, _, r in units]
        digest = hashlib.sha256(json.dumps(slots, separators=(",", ":")).encode()).hexdigest()
        if SYNC_EDITION.get(key) != digest:
            raise ValueError(f"Review course sync layout before changing {key}: {digest}")
        scopes[key] = {"id": course, "edition": edition, "units": units,
                       "titles": [index["title"] for index in pair]}
    if scopes.keys() != SYNC_EDITION.keys():
        raise ValueError("Unrecognized course set")
    return scopes


def pilot_module(bundle):
    # The compact cloud protocol lives in the private module scope. The SDK,
    # account controls and credentials are never copied to the public build.
    protocol = b"\n".join((ROOT / "docs/grade" / file).read_bytes()
                          for file in ("edition.js", "notebook.js"))
    return (b"import {installAccount} from './framework/study.mjs'\n"
            b"import {decode,bookmarks,openBook} from './framework/progress.mjs'\n" + protocol +
            b"\n;const pilotSession={book:null,bookmarks,openBook,layouts:" +
            json.dumps(layouts(), separators=(",", ":")).encode() + b"};\n" + bundle +
            b"\n;installAccount(pilotSession.driver(decode))\nawait import('./framework/app.mjs')\n")


def pilot_css():
    return b"\n".join((HERE / "sql-connect" / file).read_bytes() for file in ("profile.css", "panel.css"))
