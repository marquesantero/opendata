"""Run local Playwright suites with an isolated, ephemeral HTTP server."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import subprocess
import sys
from threading import Thread

ROOT = Path(__file__).resolve().parents[1]


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


candidate = sys.argv[1:] == ['--candidate']
folder = ROOT / ('_site' if candidate else 'docs')
if candidate and not (folder/'rc/index.html').is_file():
    raise SystemExit("Build _site with tools/pages.py first")
with ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(folder))) as http:
    Thread(target=http.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{http.server_port}/" + ("rc/" if candidate else "navegacao.html")
    try:
        tests = sorted((ROOT / "tools/sql-web").glob("check*.mjs"))
        if candidate:
            subprocess.run(["node", "tools/sql-web/course-public.mjs", url.removesuffix("rc/")],
                           cwd=ROOT, check=True, timeout=120)
            tests = [ROOT / f"tools/sql-web/check-{name}.mjs"
                     for name in ("portal", "catalog", "learning", "porto", "workshops")]
        elif "BROWSER_SHARD" in os.environ:
            n = int(os.environ["BROWSER_SHARD"])
            assert n in range(5)
            # Run the full translation audit separately because it exercises every engine.
            longest = ROOT / "tools/sql-web/check-english.mjs"
            tests.remove(longest)
            tests = [longest] if n == 4 else tests[n::4]
        assert tests
        for path in tests:
            if "--online" in sys.argv and "--online" not in path.read_text():
                continue
            print(path.name, flush=True)
            subprocess.run(["node", str(path), *([] if candidate else sys.argv[1:])], env=dict(os.environ, PORTAL=url),
                           check=True, timeout=720)
    finally:
        http.shutdown()
