"""Lightweight multi-threaded local static server for AI Engineering Lab."""
import http.server
import socketserver
import sys


class QuietThreadingServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True
    request_queue_size = 128


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    host = sys.argv[2] if len(sys.argv) > 2 else "127.0.0.1"
    handler = http.server.SimpleHTTPRequestHandler
    with QuietThreadingServer((host, port), handler) as httpd:
        print(f"AI Engineering Lab serving at http://{host}:{port}")
        sys.stdout.flush()
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
