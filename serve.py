"""Local preview server for the static turismoepuyen.com.ar backup."""

from __future__ import annotations

import hashlib
import json
import os
import re
import secrets
import sys
import threading
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse

# Preview config - bind address, port, and which files get origin rewrites.
HOST = "127.0.0.1"
PORT = int(os.environ.get("PORT") or 8080)
NO_BROWSER = os.environ.get("NO_BROWSER") == "1"
REWRITE_EXTENSIONS = {".html", ".htm", ".css", ".js", ".json", ".svg", ".xml"}
ORIGIN_PATTERNS = (
    re.compile(r"https?:\\/\\/turismoepuyen\.com\.ar", re.IGNORECASE),
    re.compile(r"https?://turismoepuyen\.com\.ar", re.IGNORECASE),
    re.compile(r"https?%3A%2F%2Fturismoepuyen\.com\.ar", re.IGNORECASE),
    re.compile(r"//turismoepuyen\.com\.ar", re.IGNORECASE),
)

# Backup root - HTML/CSS/JS/images downloaded into mirror/.
REPO = Path(__file__).resolve().parent
ROOT = REPO / "mirror"
PORTAL_PUBLIC = REPO / "portal" / "public"
PORTAL_PRIVATE = REPO / "portal" / "private"
CREDENTIALS_FILE = PORTAL_PRIVATE / "credentials.json"
PORTAL_PREFIXES = ("/portal", "/admin", "/prestadores", "/portal-data")
CREDENTIAL_KEYS = {"passwordHash", "passwordSalt"}
ADMIN_EMAIL = "turismo@local"
ADMIN_PROFILE_ID = "usr_admin"

# Process locks and in-memory sessions - local demo auth stays on this server.
CREDENTIALS_LOCK = threading.Lock()
SESSIONS_LOCK = threading.Lock()
SESSIONS: dict[str, dict[str, str]] = {}


# Origin rewrite - turn live-site URLs into localhost-relative paths.
def rewrite_origin(text: str) -> str:
    for pattern in ORIGIN_PATTERNS:
        text = pattern.sub("", text)
    return text


# Credential strip - never send password hashes or salts on world-readable JSON.
def strip_credentials(value):
    if isinstance(value, list):
        return [strip_credentials(item) for item in value]
    if isinstance(value, dict):
        return {key: strip_credentials(nested) for key, nested in value.items() if key not in CREDENTIAL_KEYS}
    return value


def hash_password(password: str, salt: str) -> str:
    return hashlib.sha256(f"{salt}:{password}".encode("utf-8")).hexdigest()


def infer_role(profile: dict) -> str:
    if str(profile.get("role") or "") == "admin":
        return "admin"
    if str(profile.get("id") or "") == ADMIN_PROFILE_ID:
        return "admin"
    if str(profile.get("email") or "").strip().lower() == ADMIN_EMAIL:
        return "admin"
    return "provider"


def load_credentials() -> dict:
    if not CREDENTIALS_FILE.is_file():
        return {"profiles": []}
    return json.loads(CREDENTIALS_FILE.read_text(encoding="utf-8"))


def save_credentials(payload: dict) -> None:
    PORTAL_PRIVATE.mkdir(parents=True, exist_ok=True)
    CREDENTIALS_FILE.write_text(json.dumps(payload, indent=2), encoding="utf-8")


def find_credential(email: str) -> dict | None:
    needle = email.strip().lower()
    for profile in load_credentials().get("profiles", []):
        if str(profile.get("email", "")).lower() == needle:
            return profile
    return None


def issue_session(profile: dict) -> str:
    token = secrets.token_hex(24)
    with SESSIONS_LOCK:
        SESSIONS[token] = {
            "profileId": str(profile.get("id") or ""),
            "email": str(profile.get("email") or "").strip().lower(),
            "role": infer_role(profile),
        }
    return token


def session_from_headers(headers) -> dict | None:
    raw = str(headers.get("Authorization") or "")
    if not raw.lower().startswith("bearer "):
        return None
    token = raw.split(" ", 1)[1].strip()
    if not token:
        return None
    with SESSIONS_LOCK:
        session = SESSIONS.get(token)
        return dict(session) if session else None


def profile_id_taken(payload: dict, profile_id: str, email: str) -> bool:
    needle = email.strip().lower()
    for row in payload.get("profiles", []):
        if str(row.get("id") or "") == profile_id and str(row.get("email") or "").lower() != needle:
            return True
    return False


def safe_new_profile_id(payload: dict, requested_id: str, email: str) -> str:
    candidate = requested_id.strip()
    if (
        candidate
        and candidate != ADMIN_PROFILE_ID
        and email.strip().lower() != ADMIN_EMAIL
        and not profile_id_taken(payload, candidate, email)
    ):
        return candidate
    fallback = f"usr_{email.strip().lower()}"
    if not profile_id_taken(payload, fallback, email) and fallback != ADMIN_PROFILE_ID:
        return fallback
    return f"usr_{secrets.token_hex(8)}"


# Local preview handler - serves mirror files and rewrites HTML/CSS/JS origins.
class BackupHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, format: str, *args) -> None:
        sys.stderr.write("%s - %s\n" % (self.address_string(), format % args))

    def require_admin_session(self) -> dict | None:
        session = session_from_headers(self.headers)
        if not session:
            self.send_json(401, {"ok": False, "error": "Admin session required"})
            return None
        if session.get("role") != "admin":
            self.send_json(403, {"ok": False, "error": "Admin session required"})
            return None
        live = find_credential(session.get("email") or "")
        if not live or infer_role(live) != "admin" or live.get("status") == "disabled":
            self.send_json(403, {"ok": False, "error": "Admin session required"})
            return None
        return session

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        request_path = unquote(parsed.path)
        length = int(self.headers.get("Content-Length") or 0)
        raw = self.rfile.read(length) if length else b"{}"
        try:
            body = json.loads(raw.decode("utf-8") or "{}")
        except json.JSONDecodeError:
            self.send_json(400, {"ok": False, "error": "Invalid JSON"})
            return
        if request_path == "/portal-data/login":
            self.handle_login(body)
            return
        if request_path == "/portal-data/change-password":
            self.handle_change_password(body)
            return
        if request_path == "/portal-data/set-password":
            self.handle_set_password(body)
            return
        if request_path == "/portal-data/set-status":
            self.handle_set_status(body)
            return
        self.send_json(404, {"ok": False, "error": "Not found"})

    def handle_login(self, body: dict) -> None:
        with CREDENTIALS_LOCK:
            profile = find_credential(str(body.get("email") or ""))
        password = str(body.get("password") or "")
        if (
            not profile
            or not profile.get("passwordSalt")
            or hash_password(password, str(profile.get("passwordSalt"))) != profile.get("passwordHash")
        ):
            self.send_json(401, {"ok": False, "error": "Invalid credentials"})
            return
        if profile.get("status") == "disabled":
            self.send_json(403, {"ok": False, "error": "Account disabled"})
            return
        token = issue_session(profile)
        self.send_json(
            200,
            {
                "ok": True,
                "profileId": profile.get("id"),
                "token": token,
                "role": infer_role(profile),
            },
        )

    def handle_change_password(self, body: dict) -> None:
        email = str(body.get("email") or "").strip().lower()
        current = str(body.get("current") or "")
        nxt = str(body.get("next") or "")
        if len(nxt) < 8:
            self.send_json(400, {"ok": False, "error": "Password too short"})
            return
        with CREDENTIALS_LOCK:
            payload = load_credentials()
            profile = next((row for row in payload.get("profiles", []) if str(row.get("email", "")).lower() == email), None)
            if (
                not profile
                or hash_password(current, str(profile.get("passwordSalt"))) != profile.get("passwordHash")
            ):
                self.send_json(401, {"ok": False, "error": "Invalid credentials"})
                return
            if profile.get("status") == "disabled":
                self.send_json(403, {"ok": False, "error": "Account disabled"})
                return
            salt = hashlib.sha256(os.urandom(16)).hexdigest()[:32]
            profile["passwordSalt"] = salt
            profile["passwordHash"] = hash_password(nxt, salt)
            profile["mustChangePassword"] = False
            save_credentials(payload)
        self.send_json(200, {"ok": True})

    def handle_set_password(self, body: dict) -> None:
        if self.require_admin_session() is None:
            return
        email = str(body.get("email") or "").strip().lower()
        password = str(body.get("password") or "")
        if not email:
            self.send_json(400, {"ok": False, "error": "Email required"})
            return
        if len(password) < 8:
            self.send_json(400, {"ok": False, "error": "Password too short"})
            return
        with CREDENTIALS_LOCK:
            payload = load_credentials()
            profile = next((row for row in payload.get("profiles", []) if str(row.get("email", "")).lower() == email), None)
            salt = hashlib.sha256(os.urandom(16)).hexdigest()[:32]
            hashed = hash_password(password, salt)
            if profile is None:
                if email == ADMIN_EMAIL:
                    self.send_json(403, {"ok": False, "error": "Cannot mint admin credentials"})
                    return
                profile = {
                    "id": safe_new_profile_id(payload, str(body.get("profileId") or ""), email),
                    "email": email,
                    "status": "active",
                    "role": "provider",
                }
                payload.setdefault("profiles", []).append(profile)
            profile["passwordSalt"] = salt
            profile["passwordHash"] = hashed
            profile["mustChangePassword"] = bool(body.get("mustChangePassword"))
            if infer_role(profile) != "admin":
                profile["role"] = "provider"
            save_credentials(payload)
        self.send_json(200, {"ok": True, "profileId": profile.get("id")})

    def handle_set_status(self, body: dict) -> None:
        if self.require_admin_session() is None:
            return
        email = str(body.get("email") or "").strip().lower()
        status = str(body.get("status") or "")
        if status not in ("active", "disabled"):
            self.send_json(400, {"ok": False, "error": "Invalid status"})
            return
        with CREDENTIALS_LOCK:
            payload = load_credentials()
            profile = next((row for row in payload.get("profiles", []) if str(row.get("email", "")).lower() == email), None)
            if not profile:
                self.send_json(404, {"ok": False, "error": "Profile not found"})
                return
            if infer_role(profile) == "admin":
                self.send_json(403, {"ok": False, "error": "Cannot disable admin"})
                return
            profile["status"] = status
            save_credentials(payload)
        self.send_json(200, {"ok": True, "status": status})

    def send_json(self, status: int, payload: dict) -> None:
        data = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        request_path = unquote(parsed.path)
        if request_path.startswith("/portal/private") or request_path.startswith("/private/"):
            self.send_error(404, "Not found")
            return
        portal_file = self.resolve_portal(request_path)
        if portal_file is not None:
            self.send_local_file(portal_file, rewrite=False)
            return

        local_path = Path(self.translate_path(request_path))

        if local_path.is_dir():
            for name in ("index.html", "index.htm"):
                candidate = local_path / name
                if candidate.is_file():
                    local_path = candidate
                    break

        if local_path.suffix.lower() in REWRITE_EXTENSIONS and local_path.is_file():
            self.send_local_file(local_path, rewrite=True)
            return

        super().do_GET()

    def resolve_portal(self, request_path: str) -> Path | None:
        if not PORTAL_PUBLIC.is_dir():
            return None
        if request_path.startswith("/portal-data/"):
            candidate = PORTAL_PUBLIC / "data" / request_path.removeprefix("/portal-data/")
            return candidate if candidate.is_file() else None
        if request_path in ("/assets/portal.css", "/assets/portal-app.js", "/assets/portal-config.js", "/assets/listing.css"):
            candidate = PORTAL_PUBLIC / "assets" / Path(request_path).name
            return candidate if candidate.is_file() else None
        matched = next((prefix for prefix in PORTAL_PREFIXES if request_path == prefix or request_path.startswith(prefix + "/")), None)
        if not matched or matched == "/portal-data":
            return None
        relative = request_path.lstrip("/")
        candidate = PORTAL_PUBLIC / relative
        if candidate.is_dir():
            index = candidate / "index.html"
            return index if index.is_file() else None
        if candidate.is_file():
            return candidate
        # SPA fallback - /prestadores/<slug>/ uses the shared listing shell.
        if matched == "/prestadores":
            fallback = PORTAL_PUBLIC / "prestadores" / "index.html"
            return fallback if fallback.is_file() else None
        if matched in ("/portal", "/admin"):
            fallback = PORTAL_PUBLIC / matched.lstrip("/") / "index.html"
            return fallback if fallback.is_file() else None
        return None

    def send_local_file(self, local_path: Path, rewrite: bool) -> None:
        if local_path.suffix.lower() in REWRITE_EXTENSIONS and local_path.is_file():
            raw = local_path.read_text(encoding="utf-8", errors="replace")
            text = rewrite_origin(raw) if rewrite else raw
            if local_path.suffix.lower() == ".json":
                try:
                    text = json.dumps(strip_credentials(json.loads(text)), ensure_ascii=False)
                except json.JSONDecodeError:
                    pass
            data = text.encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", self.guess_type(str(local_path)))
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(data)
            return
        self.send_response(200)
        payload = local_path.read_bytes()
        self.send_header("Content-Type", self.guess_type(str(local_path)))
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(payload)


# Server bootstrap - listen on localhost and open the browser.
def main() -> None:
    if not ROOT.is_dir():
        raise SystemExit(f"No se encontro la carpeta del backup: {ROOT}")

    os.chdir(ROOT)
    httpd = ThreadingHTTPServer((HOST, PORT), BackupHandler)
    httpd.request_queue_size = 64
    url = f"http://{HOST}:{PORT}/"
    print(f"Backup local en {url}", flush=True)
    print("Ctrl+C para detener.", flush=True)
    if not NO_BROWSER:
        webbrowser.open(url)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServidor detenido.")
        httpd.server_close()


if __name__ == "__main__":
    main()
