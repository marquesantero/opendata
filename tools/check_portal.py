"""Local asset, syntax, CSP and external reference checks."""
import ast
import base64
import hashlib
from html.parser import HTMLParser
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
html = (DOCS / "navegacao.html").read_text()


class Assets(HTMLParser):
    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        if tag in ("script", "link"):
            resource = data["src" if tag == "script" else "href"]
            assert (DOCS / urlsplit(resource).path).is_file(), resource
        assert not any(key.startswith("on") for key in data), tag


Assets().feed(html)
for language in ("python", "sql"):
    source = (DOCS / language / "runner.js").read_text()
    bootstrap = source.split("<script>")[1].split("</script>")[0]
    digest = base64.b64encode(hashlib.sha256(bootstrap.encode()).digest()).decode()
    assert f"'sha256-{digest}'" in html, language
for root in [DOCS, ROOT / "tools", ROOT / "framework"]:
    for p in root.rglob("*"):
        if "node_modules" in p.parts:
            continue
        if p.suffix == ".py":
            ast.parse(p.read_text(), filename=str(p))
        if p.suffix in (".js", ".mjs", ".cjs") and p.name != "runtime.js":
            subprocess.run(["node", "--check", str(p)], check=True)
        if p.suffix == ".css":
            css = p.read_text()
            assert css.count("{") == css.count("}"), p
            for url in re.findall(r'url\(([^)]+)\)', css):
                url = url.strip("'\"")
                if not urlsplit(url).scheme:
                    assert (p.parent / url).is_file(), url
print("Portal · assets, HTML, scripts, stylesheets and CSP OK")
if "--online" in sys.argv:
    refs = set()
    for p in (ROOT/"README.md", DOCS/"referencias.md", DOCS/"samples/README.md"):
        refs.update(re.findall(r'\]\((https://[^)]+)\)', p.read_text()))
    failed = []
    for url in sorted(refs):
        try:
            with urlopen(Request(url, headers={"User-Agent": "OpenData-link-check"}), timeout=12):
                pass
        except OSError as error:
            print(url, error)
            failed.append(url)
    if failed:
        raise SystemExit(f"Review {len(failed)} of {len(refs)} references")
