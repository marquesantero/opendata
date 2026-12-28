"""VM only. Serve two public OIDC metadata documents and verify the RBAC lab."""

import http.server
import json
from pathlib import Path
import ssl
import sys
import time
from urllib.error import HTTPError
from urllib.request import Request, urlopen


class Metadata(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        # Never serve private files on the seed disk.
        routes = {
            "/.well-known/openid-configuration": "discovery.json",
            "/keys": "jwks.json",
        }
        if self.path not in routes:
            self.send_error(404)
            return
        body = Path(routes[self.path]).read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def serve():
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 17443), Metadata)
    tls = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    tls.load_cert_chain("issuer.pem", "tls.key")
    server.socket = tls.wrap_socket(server.socket, server_side=True)
    server.serve_forever()


def probe():
    tls = ssl.create_default_context(
        cafile="/var/lib/rancher/k3s/server/tls/server-ca.crt"
    )
    base = "https://127.0.0.1:6443/api/v1/namespaces/porto/configmaps"
    for name, path, expected in [
        ("reader", "/batch", 200),
        ("reader", "", 403),
        ("visitor", "/batch", 403),
        ("other-app", "/batch", 401),
    ]:
        token = Path(name + ".jwt").read_text()
        request = Request(base + path, headers={"Authorization": "Bearer " + token})
        for n in range(20):
            try:
                with urlopen(request, context=tls, timeout=5) as response:
                    code = response.status
                    if (
                        code == 200
                        and json.load(response)["metadata"]["name"] != "batch"
                    ):
                        raise RuntimeError("Wrong object")
            except HTTPError as exc:
                code = exc.code
                exc.close()
            if code == expected or name != "reader" or not path:
                break
            time.sleep(0.5)
        print("PORTO_ACCESS", name, "read" if path else "list", code, flush=True)
        if code != expected:
            raise RuntimeError("Unexpected API decision")


if __name__ == "__main__":
    if not Path("/mnt/porto/porto-seed").is_file():
        raise SystemExit("Run inside the Porto VM only")
    {"serve": serve, "probe": probe}[sys.argv[1]]()
