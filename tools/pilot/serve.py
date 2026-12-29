"""Serve an immutable guest portal and a separate observer origin on loopback."""
import argparse
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
from threading import Event, Thread

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE.parent))
import pages


class Local(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def list_directory(self, path):
        self.send_error(404)

    def do_GET(self):
        if self.headers.get("Host") != f"127.0.0.1:{self.server.server_port}":
            return self.send_error(403)
        super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("X-Robots-Tag", "noindex")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy", self.server.policy)
        super().end_headers()


@contextmanager
def serve(folder, policy):
    handler = partial(Local, directory=str(folder))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        server.policy = policy + "; frame-ancestors 'none'"
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/"
        finally:
            server.shutdown()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--logic", action="store_true", help="Use the Logic course and observation desk")
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--staged", action="store_true", help="Local rehearsal only")
    args = parser.parse_args()
    if args.staged and not args.check:
        parser.error("--staged requires --check")
    if args.staged:
        rev = pages.git("write-tree").decode().strip()
    else:
        target = os.environ.get("PILOT_REV", "HEAD")
        if target != "HEAD" and not re.fullmatch(r"[0-9a-f]{10,40}", target):
            parser.error("PILOT_REV must be a local Git commit ID (at least 10 digits)")
        rev = pages.git("rev-parse", "--verify", target+"^{commit}").decode().strip()
    with tempfile.TemporaryDirectory(prefix="open-data-pilot-") as tmp:
        student, observer = Path(tmp)/"student", Path(tmp)/"observer"
        if args.logic:
            from logic import prepare
            edition = prepare(student, observer, rev, pages.git)
        else:
            pages.export(student, rev)
            observer.mkdir()
            # Take both sides from the same Git snapshot. Never serve the checkout or submissions.
            for name in ["index.html", "observer.js", "records.js", "pilot.css", "task.html", "task.js"]:
                folder = student if name.startswith("task.") else observer
                (folder/name).write_bytes(pages.git("show", f"{rev}:tools/pilot/{name}"))
            (student/"pilot.css").write_bytes((observer/"pilot.css").read_bytes())
            edition = re.search(r"version:'([0-9.]+)'", (student/"grade/edition.js").read_text())[1]
        html = (student/"index.html").read_text()
        policy = re.search(r'http-equiv="Content-Security-Policy" content="([^"]+)"', html)[1]
        policy = re.sub(r"connect-src [^;]+;", "connect-src 'self' blob:;", policy)
        with serve(student, policy) as portal:
            config = f"const pilot={{portal:'{portal}',revision:'{rev}',edition:'{edition}'}}\n"
            (observer/"config.js").write_text(config)
            restricted = "default-src 'none'; script-src 'self'; style-src 'self'; base-uri 'none'; form-action 'none'"
            with serve(observer, restricted) as desk:
                if args.check:
                    suite = "logic-pilot" if args.logic else "pilot"
                    subprocess.run(["node", f"tools/sql-web/{suite}.mjs"], check=True, cwd=ROOT,
                                   env=dict(os.environ, DESK=desk, STUDENT=portal), timeout=240)
                else:
                    route = f"logic/{edition}/01.01/step-1" if args.logic else "home"
                    print(f"Open Data · {edition} · {rev[:10]}\nObservador  {desk}\nAluno       {portal}#/pt/{route}", flush=True)
                    print("Encerre com Ctrl+C. Guarde as fichas em pasta privada fora do projeto.", flush=True)
                    try:
                        Event().wait()
                    except KeyboardInterrupt:
                        pass


if __name__ == "__main__":
    main()
