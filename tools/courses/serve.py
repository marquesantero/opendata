"""Build a disposable, local-only course preview. No credentials or account SDK."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from threading import Thread

ROOT = Path(__file__).resolve().parents[2]


class PreviewHandler(SimpleHTTPRequestHandler):
    """Expose the existing static portal without symlinks or a second checkout."""

    def translate_path(self, path):
        local = Path(super().translate_path(path))
        portal = Path(self.directory) / "portal"
        if local.is_relative_to(portal):
            return str(ROOT / "docs" / local.relative_to(portal))
        return str(local)


parser = argparse.ArgumentParser()
parser.add_argument("--port", type=int, default=19487)
parser.add_argument("--check", action="store_true")
args = parser.parse_args()
with TemporaryDirectory() as temp:
    site = Path(temp) / "preview"
    subprocess.run(["node", "tools/courses/build.mjs", site], cwd=ROOT, check=True)
    subprocess.run(["node", "tools/courses/demo.mjs", site], cwd=ROOT, check=True)
    handler = partial(PreviewHandler, directory=str(site))
    with ThreadingHTTPServer(("127.0.0.1", 0 if args.check else args.port), handler) as server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(url, flush=True)
        if args.check:
            Thread(target=server.serve_forever, daemon=True).start()
            try:
                candidate = site / "candidate"
                subprocess.run(["node", "tools/courses/build.mjs", candidate, "--rehearsal"],
                               cwd=ROOT, check=True)
                old = partial(SimpleHTTPRequestHandler, directory=str(ROOT / "docs"))
                with ThreadingHTTPServer(("127.0.0.1", 0), old) as portal:
                    Thread(target=portal.serve_forever, daemon=True).start()
                    original = f"http://127.0.0.1:{portal.server_port}/navegacao.html"
                    try:
                        subprocess.run(["node", "tools/sql-web/equivalence.mjs", url, original],
                                       cwd=ROOT, check=True, timeout=90)
                    finally:
                        portal.shutdown()
                for suite in ("engine", "course-learning", "course-progress", "course-catalog", "migration", "course-workshops", "course-rehearsal",
                              "course-python", "course-bikes", "course-logic", "course-algorithm", "course-watch", "course-collections"):
                    subprocess.run(["node", f"tools/sql-web/{suite}.mjs", url],
                                   cwd=ROOT, check=True, timeout=480)
                for group in ("F01", "F04", "F07", "F10"):
                    subprocess.run(["node", "tools/sql-web/course-foundations.mjs", url, group],
                                   cwd=ROOT, check=True, timeout=480)
            finally:
                server.shutdown()
        else:
            server.serve_forever()
