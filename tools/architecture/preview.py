"""A local-only preview. Serve portal files and a small, explicit list of demo assets."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, unquote
import mimetypes

HERE = Path(__file__).resolve().parent
DOCS = HERE.parents[1] / "docs"
DEMO = {"demo.html", "demo.mjs", "continuity.mjs", "demo.css"}


class Preview(BaseHTTPRequestHandler):
    def do_GET(self):
        name = unquote(urlsplit(self.path).path).lstrip("/") or "demo.html"
        path = (HERE if name in DEMO else DOCS) / name
        if name not in DEMO and not path.resolve().is_relative_to(DOCS):
            return self.send_error(404)
        if not path.is_file():
            return self.send_error(404)
        content = path.read_bytes()
        if name == "demo.html":
            scripts = ["mapa.js", "grade/base.js"]
            scripts += [str(p.relative_to(DOCS)) for p in sorted((DOCS/"grade").glob("[0-9][0-9]-*.js"))]
            scripts += ["grade/ui.js", "grade/learning.js"]
            tags = "".join(f'<script src="{p}"></script>' for p in scripts)
            content = content.replace(b"<!-- curriculum -->", tags.encode())
        self.send_response(200)
        self.send_header("Content-Type", mimetypes.guess_type(name)[0] or "application/octet-stream")
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Referrer-Policy", "no-referrer")
        if name == "demo.html":
            self.send_header("Content-Security-Policy",
                             "default-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'")
        self.end_headers()
        self.wfile.write(content)

    def log_message(self, *_):
        pass


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 19375), Preview) as server:
        print("http://127.0.0.1:19375/  ·  http://127.0.0.1:19375/navegacao.html#/pt/learning", flush=True)
        server.serve_forever()
