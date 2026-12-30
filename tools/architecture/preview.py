"""A local-only preview. Serve portal files and a small, explicit list of demo assets."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, unquote
import mimetypes
from course_site import asset

HERE = Path(__file__).resolve().parent

DEMO = {"demo.html", "demo.mjs", "continuity.mjs", "demo.css"}


class Preview(BaseHTTPRequestHandler):
    def do_GET(self):
        name = unquote(urlsplit(self.path).path).lstrip("/") or "demo.html"
        if name in DEMO:
            content = (HERE / name).read_bytes()
        elif name == "grade/edition.js":
            content = (HERE.parents[1] / "docs" / name).read_bytes()
        else:
            content = asset(name)
        if content is None:
            return self.send_error(404)
        self.send_response(200)
        self.send_header("Content-Type", mimetypes.guess_type(name)[0] or "application/octet-stream")
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Referrer-Policy", "no-referrer")
        if name == "demo.html":
            self.send_header("Content-Security-Policy",
                             "default-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'")
        self.end_headers()
        self.wfile.write(content)

    def log_message(self, *_):
        pass


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 19375), Preview) as server:
        print("http://127.0.0.1:19375/  ·  http://127.0.0.1:19375/index.html#/pt/learning", flush=True)
        server.serve_forever()
