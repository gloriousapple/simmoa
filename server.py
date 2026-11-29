#!/usr/bin/env python3
"""
SimMoa (심모아) Local Web Server
- Serves the Danawa-style eSIM price comparison SPA on http://127.0.0.1:8788
- GET  /api/plans   -> returns live-scraped normalized multi-seller JSON (auto-crawls if missing)
- POST /api/refresh -> triggers a fresh live multi-seller crawl and returns updated stats
"""
import json
import os
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

import crawler

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, "data", "plans.json")
PORT = 8788

_crawl_lock = threading.Lock()


class SimMoaHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def log_message(self, format, *args):
        pass

    def _send_json(self, obj, status=200):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path.split("?")[0] == "/api/plans":
            if not os.path.exists(DATA_PATH):
                with _crawl_lock:
                    if not os.path.exists(DATA_PATH):
                        crawler.run_crawl()
            with open(DATA_PATH, "r", encoding="utf-8") as f:
                raw = f.read().encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)
            return
        super().do_GET()

    def do_POST(self):
        if self.path.split("?")[0] == "/api/refresh":
            if not _crawl_lock.acquire(blocking=False):
                self._send_json({"ok": False, "message": "이미 실시간 수집이 진행 중입니다."}, status=409)
                return
            try:
                payload = crawler.run_crawl()
                self._send_json({
                    "ok": True,
                    "updated_at": payload["updated_at"],
                    "total_plans": payload["total_plans"],
                    "usd_krw": payload["usd_krw"],
                    "seller_counts": payload["seller_counts"],
                    "elapsed_sec": payload["elapsed_sec"],
                })
            except Exception as e:
                self._send_json({"ok": False, "message": str(e)}, status=500)
            finally:
                _crawl_lock.release()
            return
        self.send_error(404)


def main():
    os.chdir(BASE_DIR)
    server = ThreadingHTTPServer(("127.0.0.1", PORT), SimMoaHandler)
    print(f"[simmoa] Serving Danawa-style eSIM comparison at http://127.0.0.1:{PORT}")
    server.serve_forever()


if __name__ == "__main__":
    main()
