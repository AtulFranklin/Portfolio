#!/usr/bin/env python3
# local preview server, rebuilds the site every time a page is opened
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from build import build
from content import ROOT


class PreviewHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.split("?")[0].endswith(("/", ".html")):
            self.rebuild()
        super().do_GET()

    def rebuild(self):
        try:
            build()
        except SystemExit as stopped:  # a text file has a mistake, show the last good page
            print(stopped)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass  # only build messages in the Terminal


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print(f"Previewing at http://127.0.0.1:{port}/ - press Ctrl+C or close this window to stop.")
    ThreadingHTTPServer(("127.0.0.1", port), partial(PreviewHandler, directory=ROOT)).serve_forever()
