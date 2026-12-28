"""Build a disposable, local-only course preview. No credentials or account SDK."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from threading import Thread

ROOT = Path(__file__).resolve().parents[2]
parser = argparse.ArgumentParser()
parser.add_argument("--port", type=int, default=19487)
parser.add_argument("--check", action="store_true")
args = parser.parse_args()
with TemporaryDirectory() as temp:
    site = Path(temp) / "preview"
    subprocess.run(["node", "tools/courses/build.mjs", site], cwd=ROOT, check=True)
    handler = partial(SimpleHTTPRequestHandler, directory=str(site))
    with ThreadingHTTPServer(("127.0.0.1", 0 if args.check else args.port), handler) as server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(url, flush=True)
        if args.check:
            Thread(target=server.serve_forever, daemon=True).start()
            try:
                subprocess.run(["node", "tools/sql-web/engine.mjs", url], cwd=ROOT, check=True, timeout=180)
            finally:
                server.shutdown()
        else:
            server.serve_forever()
