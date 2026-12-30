"""Write static listing shells so GitHub Pages can open /prestadores/<slug>/."""

from __future__ import annotations

import json
import shutil
from pathlib import Path

# Paths - repo root, listings index, public seed, and mirror output.
ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / "mirror" / "data" / "listings-index.json"
SEED = ROOT / "portal" / "public" / "data" / "seed.json"
MIRROR = ROOT / "mirror"

# Listing shell - same markup serve.py uses for the SPA fallback.
LISTING_HTML = """<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Ficha · Turismo Epuyén</title>
  <link rel="stylesheet" href="/assets/v2-cards.css?v=3">
  <link rel="stylesheet" href="/assets/portal.css?v=3">
</head>
<body data-page="listing">
  <div id="app"></div>
  <script src="/assets/v2-cards.js?v=2"></script>
  <script src="/assets/portal-app.js?v=3"></script>
</body>
</html>
"""


# Seed copy - GitHub Pages cannot serve portal/public, so the public seed lives in the mirror.
def copy_public_seed(mirror_dir: Path = MIRROR, seed_path: Path = SEED) -> Path:
    dest = mirror_dir / "data" / "portal-seed.json"
    dest.parent.mkdir(parents=True, exist_ok=True)
    if not seed_path.is_file():
        raise SystemExit(f"No se encontro el seed publico: {seed_path}")
    shutil.copyfile(seed_path, dest)
    return dest


# Listing folders - one index.html per slug so static hosts return 200.
def write_listing_pages(mirror_dir: Path = MIRROR, index_path: Path = INDEX) -> int:
    payload = json.loads(index_path.read_text(encoding="utf-8"))
    written = 0
    for item in payload.get("items") or []:
        slug = str(item.get("slug") or "").strip()
        if not slug or "/" in slug or "\\" in slug:
            continue
        dest = mirror_dir / "prestadores" / slug / "index.html"
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(LISTING_HTML, encoding="utf-8")
        written += 1
    return written


# Entry point - refresh listing shells and the static seed used by the preview.
def main() -> None:
    copy_public_seed()
    count = write_listing_pages()
    print(f"Wrote {count} listing pages and mirror/data/portal-seed.json", flush=True)


if __name__ == "__main__":
    main()
