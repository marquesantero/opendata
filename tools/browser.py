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


with ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(ROOT / "docs"))) as http:
    Thread(target=http.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{http.server_port}/navegacao.html"
    try:
        for path in sorted((ROOT / "tools/sql-web").glob("check*.mjs")):
            if "--online" in sys.argv and "--online" not in path.read_text():
                continue
            print(path.name, flush=True)
            subprocess.run(["node", str(path), *sys.argv[1:]], env=dict(os.environ, PORTAL=url),
                           check=True, timeout=300)
    finally:
        http.shutdown()
