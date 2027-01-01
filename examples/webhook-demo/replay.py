"""Replay fictional events to a short-lived, loopback-only receiver."""
import http.client
import json
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path


EVENTS = Path(__file__).resolve().parents[1] / "fixtures" / "events.json"
PATH = "/demo-inbox"


class Receiver(BaseHTTPRequestHandler):
    def log_message(self, *args):
        # No request data in the server log.
        pass

    def do_POST(self):
        if self.path != PATH:
            return self.respond(404, "not_found")
        if self.headers.get_content_type() != "application/json":
            return self.respond(415, "json_only")
        try:
            length = int(self.headers.get("Content-Length", ""))
        except ValueError:
            return self.respond(400, "invalid_length")
        if length < 1 or length > 4096:
            return self.respond(413, "size_limit")

        try:
            event = json.loads(self.rfile.read(length).decode("utf-8"))
        except (ValueError, RecursionError):
            return self.respond(400, "invalid_json")
        if not isinstance(event, dict) or event.get("kind") != "question":
            return self.respond(422, "invalid_event")
        for field in ("id", "clip", "text"):
            if not isinstance(event.get(field), str) or not event[field].strip():
                return self.respond(422, "invalid_event")

        # The demo runs serially. The dictionary dies with the server.
        inbox = self.server.inbox
        previous = inbox.get(event["id"])
        if previous is not None:
            if previous != event:
                return self.respond(409, "conflict")
            return self.respond(200, "duplicate")
        inbox[event["id"]] = event
        self.respond(202, "accepted")

    def respond(self, status, result):
        payload = json.dumps({"result": result}).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)


class LocalServer(HTTPServer):
    def get_request(self):
        client, address = super().get_request()
        client.settimeout(2)
        return client, address


def replay(payloads, path=PATH):
    with LocalServer(("127.0.0.1", 0), Receiver) as server:
        server.inbox = {}
        thread = threading.Thread(target=server.serve_forever, args=(0.05,), daemon=True)
        thread.start()
        results = []
        try:
            for payload in payloads:
                client = http.client.HTTPConnection("127.0.0.1", server.server_port, timeout=3)
                try:
                    client.request("POST", path, payload, {"Content-Type": "application/json"})
                    response = client.getresponse()
                    results.append((response.status, json.loads(response.read())["result"]))
                finally:
                    client.close()
        finally:
            server.shutdown()
            thread.join()
        return results, len(server.inbox)


def encode(event):
    return json.dumps(event, ensure_ascii=False).encode("utf-8")


def main():
    events = json.loads(EVENTS.read_text(encoding="utf-8"))
    results, count = replay(map(encode, events))
    for event, (status, result) in zip(events, results):
        print(event["id"], status, result)
    print(f"deliveries={len(results)} stored={count}")


if __name__ == "__main__":
    main()
