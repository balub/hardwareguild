"""Preview the site: python3 serve.py [port]. Then open http://localhost:8765

Same as `python3 -m http.server`, but it accepts many requests at once (the
plain one drops some, leaving missing images or styles) and turns off caching,
so a refresh always shows the latest edit.
"""
import functools
import http.server
import sys


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
folder = sys.argv[2] if len(sys.argv) > 2 else "public"
print(f"http://localhost:{port}")
Server(("127.0.0.1", port), functools.partial(Handler, directory=folder)).serve_forever()
