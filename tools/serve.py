"""Runs the app on this computer while you work on it.

Usage:   python3 tools/serve.py
Then open http://localhost:8000. Press Ctrl+C to stop.

It only accepts connections from this computer, and it tells the browser not
to keep old copies, so a refresh always shows your latest change.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

PORT = 8000
PROJECT = Path(__file__).resolve().parent.parent


class Handler(SimpleHTTPRequestHandler):
    # Some computers label .js files wrongly, and browsers then refuse to run them.
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".json": "application/json",
    }

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", PORT), partial(Handler, directory=str(PROJECT)))
    print(f"OPS SIM is running at http://localhost:{PORT}  (Ctrl+C to stop)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
