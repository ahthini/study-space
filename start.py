"""Serve the local app. Only the optional tutor needs a running Ollama model."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from http.client import HTTPConnection
from pathlib import Path
import json
import os
import webbrowser

HOST = "127.0.0.1:8513"
URL = "http://" + HOST
ROOT = Path(__file__).resolve().parent


class App(SimpleHTTPRequestHandler):
    def send_head(self):
        path = Path(self.translate_path(self.path)).resolve()
        if self.headers.get("Host") != HOST or ROOT not in path.parents and path != ROOT:
            self.send_error(403)
            return
        if path == ROOT:
            self.path = "/index.html"
        elif path.suffix not in {".html", ".js", ".css"} or ".git" in path.parts:
            self.send_error(404)
            return
        return super().send_head()

    def do_POST(self):
        if (self.path != "/ask" or self.headers.get("Origin") != URL
                or self.headers.get("Host") != HOST
                or self.headers.get_content_type() != "application/json"):
            return self.send_error(403)
        conn = HTTPConnection("127.0.0.1", 11434, timeout=110)
        try:
            length = int(self.headers.get("Content-Length", 0))
            if not 0 < length < 18000:
                return self.send_error(400)
            data = json.loads(self.rfile.read(length))
            payload = dict(model="qwen2.5:1.5b", stream=False, options={"num_predict": 420},
                           system="You are Pip, a concise revision tutor. Use plain language. Explain each step and where values come from. Admit missing facts.",
                           prompt="Passage\n"+str(data["context"])[:1200]+"\nQuestion\n"+str(data["question"])[:800])
            conn.request("POST", "/api/generate", json.dumps(payload), {"Content-Type":"application/json"})
            response = conn.getresponse()
            if response.status != 200:
                return self.send_error(503)
            body = json.dumps({"answer": json.load(response)["response"]}).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        except (KeyError, TypeError, ValueError, OSError):
            self.send_error(503)
        finally:
            conn.close()


if __name__ == "__main__":
    os.chdir(ROOT)
    try:
        server = ThreadingHTTPServer(("127.0.0.1", 8513), App)
    except OSError:
        print("Port 8513 is busy. Close any earlier Study Space window in Terminal and try again.")
        raise SystemExit(1)
    with server:
        print("Study Space is running at", URL, "Keep this window open. Press Ctrl+C to stop.")
        webbrowser.open(URL)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
