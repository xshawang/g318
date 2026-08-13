#!/usr/bin/env python3
"""Local Go88 static server with API reverse proxy to play.flfa.store."""

import http.client
import http.server
import argparse
import json
import mimetypes
import os
import ssl
import sys
import urllib.parse
from pathlib import Path


UPSTREAM_HOST = "play.flfa.store"
UPSTREAM_PORT = 443
LISTEN_HOST = os.environ.get("GO88_HOST", "127.0.0.1")
LISTEN_PORT = int(os.environ.get("GO88_PORT", "8080"))

PROXY_PREFIXES = (
    "/complete/",
    "/event-",
    "/gwms/",
    "/inbox/",
    "/lobby/",
    "/payment/",
    "/quest/",
    "/rank/",
    "/sw/",
    "/user/",
    "/v2/",
    "/verify/",
)


class Go88Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        super().end_headers()

    def log_message(self, fmt, *args):
        print(f"[go88-local] {self.address_string()} {fmt % args}", flush=True)

    def _route_path(self) -> tuple[str | None, Path | None]:
        parsed = urllib.parse.urlsplit(self.path)
        path = urllib.parse.unquote(parsed.path)
        if path == "/":
            return path, ROOT / "index.html"
        special = {
            "/8go88": ROOT / "8go88.bin",
            "/8go88.json": ROOT / "8go88.json",
            "/config-enc-v2.json": ROOT / "config-enc-v2.json",
            "/webcc/8go88wcc": ROOT / "webcc" / "8go88wcc",
            "/recaptcha/enterprise.js": ROOT / "recaptcha" / "enterprise.js",
            "/tranotinhxaxam/conf/master/config-enc-v2-g.json": (
                ROOT / "tranotinhxaxam" / "conf" / "master" / "config-enc-v2-g.json"
            ),
        }
        if path in special:
            return path, special[path]

        rel = path.lstrip("/")
        candidate = ROOT / rel
        if candidate.is_file():
            return path, candidate

        index_candidate = candidate / "index.html"
        if candidate.is_dir() and index_candidate.is_file():
            return path + "/", index_candidate
        return path, None

    def _send_file(self, file_path: Path, cacheable: bool = True):
        ctype = mimetypes.guess_type(str(file_path))[0] or "application/octet-stream"
        data = file_path.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        if not cacheable:
            self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def _send_json(self, data: dict):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _is_glms_stub(self) -> bool:
        path = urllib.parse.urlsplit(self.path).path
        return path.startswith("/glms/")

    def _handle_glms_stub(self):
        path = urllib.parse.urlsplit(self.path).path
        if path.startswith("/glms/v1/jp/h/"):
            data = []
        else:
            data = [{"vg_jackpots": []}]
        self._send_json({"status": "OK", "code": 200, "data": data})

    def _is_trackms_stub(self) -> bool:
        return urllib.parse.urlsplit(self.path).path.startswith("/trackms/")

    def _handle_trackms_stub(self):
        self._send_json({"status": "OK", "code": 200, "data": []})

    def _proxy(self):
        parsed = urllib.parse.urlsplit(self.path)
        target = parsed.path + (("?" + parsed.query) if parsed.query else "")
        body = None
        if "content-length" in {k.lower() for k in self.headers.keys()}:
            length = int(self.headers.get("Content-Length"))
            body = self.rfile.read(length)
            if body:
                try:
                    parsed_body = json.loads(body)
                    redacted = {}
                    for key, value in parsed_body.items():
                        if key.lower() in {"password", "token", "token2", "session_id", "r_token"}:
                            redacted[key] = "***"
                        else:
                            redacted[key] = value
                    print(
                        f"[go88-local] BODY {self.command} {target} {json.dumps(redacted, ensure_ascii=False)[:1200]}",
                        flush=True,
                    )
                except Exception:
                    print(
                        f"[go88-local] BODY {self.command} {target} raw {body[:200]!r}",
                        flush=True,
                    )

        headers = {
            key: value
            for key, value in self.headers.items()
            if key.lower()
            not in {
                "accept-encoding",
                "connection",
                "content-length",
                "host",
                "upgrade",
            }
        }
        headers["Host"] = UPSTREAM_HOST

        ctx = ssl._create_unverified_context()
        conn = http.client.HTTPSConnection(
            UPSTREAM_HOST, UPSTREAM_PORT, timeout=90, context=ctx
        )
        conn.request(self.command, target, body=body, headers=headers)
        resp = conn.getresponse()
        data = resp.read()
        print(
            f"[go88-local] {self.command} {target} -> {resp.status} "
            f"(body {len(data)} bytes, {data[:160]!r})",
            flush=True,
        )
        self.send_response(resp.status, resp.reason)
        keep = {
            "access-control-allow-headers",
            "access-control-allow-methods",
            "access-control-allow-origin",
            "content-type",
            "x-execution-time",
            "x-request-id",
            "x-trace-id",
        }
        for key, value in resp.getheaders():
            if key.lower() in keep:
                self.send_header(key, value)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(data)
        conn.close()

    def _should_proxy(self, path: str, exists: bool) -> bool:
        if exists:
            return False
        ext = os.path.splitext(urllib.parse.urlsplit(path).path)[1]
        return bool(ext) or path.startswith(PROXY_PREFIXES)

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def do_GET(self):
        if self._is_trackms_stub():
            self._handle_trackms_stub()
            return
        if self._is_glms_stub():
            self._handle_glms_stub()
            return
        path, file_path = self._route_path()
        if file_path is not None:
            cacheable = (
                path != "/"
                and not path.startswith(
                    (
                        "/8go88",
                        "/config-",
                        "/tranotinhxaxam",
                        "/src/project.",
                        "/src/settings.",
                        "/main.",
                        "/recaptcha/",
                    )
                )
            )
            self._send_file(file_path, cacheable=cacheable)
            return
        if self._should_proxy(path, file_path is not None):
            self._proxy()
            return
        parsed = urllib.parse.urlsplit(self.path)
        ext = os.path.splitext(parsed.path)[1]
        if not ext:
            self._send_file(ROOT / "index.html", cacheable=False)
            return
        self.send_error(404, "Not Found")

    def do_POST(self):
        if self._is_trackms_stub():
            self._handle_trackms_stub()
            return
        if self._is_glms_stub():
            self._handle_glms_stub()
            return
        self._proxy()

    def do_PUT(self):
        self._proxy()

    def do_DELETE(self):
        self._proxy()


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parent.parent)
    args = parser.parse_args()
    global ROOT
    ROOT = args.root.resolve()
    server = http.server.ThreadingHTTPServer((LISTEN_HOST, LISTEN_PORT), Go88Handler)
    print(f"[go88-local] serving {ROOT}", flush=True)
    print(f"[go88-local] http://{LISTEN_HOST}:{LISTEN_PORT}/", flush=True)
    print(f"[go88-local] API proxy -> https://{UPSTREAM_HOST}/", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
