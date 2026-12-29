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
    subprocess.run(["node", "tools/courses/demo.mjs", site], cwd=ROOT, check=True)
    handler = partial(SimpleHTTPRequestHandler, directory=str(site))
    with ThreadingHTTPServer(("127.0.0.1", 0 if args.check else args.port), handler) as server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(url, flush=True)
        if args.check:
            Thread(target=server.serve_forever, daemon=True).start()
            try:
                old = partial(SimpleHTTPRequestHandler, directory=str(ROOT / "docs"))
                with ThreadingHTTPServer(("127.0.0.1", 0), old) as portal:
                    Thread(target=portal.serve_forever, daemon=True).start()
                    original = f"http://127.0.0.1:{portal.server_port}/navegacao.html"
                    try:
                        subprocess.run(["node", "tools/sql-web/equivalence.mjs", url, original],
                                       cwd=ROOT, check=True, timeout=90)
                    finally:
                        portal.shutdown()
                for suite in ("engine", "course-progress", "migration"):
                    subprocess.run(["node", f"tools/sql-web/{suite}.mjs", url],
                                   cwd=ROOT, check=True, timeout=480)
            finally:
                server.shutdown()
        else:
            server.serve_forever()
