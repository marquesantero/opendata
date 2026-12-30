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
parser.add_argument("--shard", type=int, choices=range(5), help="Run one CI group. Omit for the full suite.")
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
                candidate = site / "candidate"
                subprocess.run(["node", "tools/courses/build.mjs", candidate, "--rehearsal"],
                               cwd=ROOT, check=True)
                if args.shard in (None, 0):
                    subprocess.run(["node", "tools/sql-web/equivalence.mjs", url],
                                   cwd=ROOT, check=True, timeout=90)
                # Separate the four Python interpreter runs and the bike project.
                suites = (
                    ("course-projects", "course-bikes", "course-progress", "course-programming"),
                    ("engine", "course-learning", "course-watch", "course-sql-labs", "course-ingest-files", "course-engineering"),
                    ("course-catalog", "course-python", "migration", "course-modeling"),
                    ("course-workshops", "course-rehearsal", "course-orders", "course-questions", "course-ingestion"),
                    ("course-logic", "course-algorithm", "course-collections", "course-queries"),
                )
                for i, group_suites in enumerate(suites):
                    if args.shard not in (None, i):
                        continue
                    for suite in group_suites:
                        subprocess.run(["node", f"tools/sql-web/{suite}.mjs", url],
                                       cwd=ROOT, check=True, timeout=720 if suite in ("course-python", "course-engineering") else 480)
                for i, group in enumerate(("F01", "F04", "F07", "F10"), start=1):
                    if args.shard not in (None, i):
                        continue
                    subprocess.run(["node", "tools/sql-web/course-foundations.mjs", url, group],
                                   cwd=ROOT, check=True, timeout=480)
            finally:
                server.shutdown()
        else:
            server.serve_forever()
