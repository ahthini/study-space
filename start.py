"""Start Study Space on this computer only."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import os
import webbrowser

if __name__ == "__main__":
    os.chdir(Path(__file__).resolve().parent)
    with ThreadingHTTPServer(("127.0.0.1", 8513), SimpleHTTPRequestHandler) as server:
        url = "http://127.0.0.1:8513/"
        print("Study Space is running at", url, "Press Ctrl+C to stop.")
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
