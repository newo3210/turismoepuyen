"""Build a GitHub Pages copy of the static mirror with rewritten URLs."""

from __future__ import annotations

import argparse
import re
import shutil
import sys
from pathlib import Path

from write_listing_pages import copy_public_seed, write_listing_pages

# Paths - repo root, live mirror, public seed, and default Pages output folder.
ROOT = Path(__file__).resolve().parents[1]
MIRROR = ROOT / "mirror"
SEED = ROOT / "portal" / "public" / "data" / "seed.json"
DEFAULT_OUT = ROOT / "_site"
DEFAULT_BASE = "/turismoepuyen"
TEXT_SUFFIXES = {".html", ".htm", ".css", ".js", ".json", ".svg", ".xml", ".txt"}

# Origin rewrite - strip the live domain so paths become root-relative.
ORIGIN_PATTERNS = (
    re.compile(r"https?:\\/\\/turismoepuyen\.com\.ar", re.IGNORECASE),
    re.compile(r"https?://turismoepuyen\.com\.ar", re.IGNORECASE),
    re.compile(r"https?%3A%2F%2Fturismoepuyen\.com\.ar", re.IGNORECASE),
    re.compile(r"//turismoepuyen\.com\.ar", re.IGNORECASE),
)


# CLI flags - output folder and GitHub Pages base path.
def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Prepare mirror/ for GitHub Pages")
    parser.add_argument("--out", default=str(DEFAULT_OUT), help="Output directory")
    parser.add_argument("--base", default=DEFAULT_BASE, help="Pages base path, e.g. /turismoepuyen")
    return parser.parse_args()


# Origin strip - turn https://turismoepuyen.com.ar/foo into /foo.
def strip_origin(text: str) -> str:
    for pattern in ORIGIN_PATTERNS:
        text = pattern.sub("", text)
    return text


# Base prefix - /assets/foo becomes /turismoepuyen/assets/foo on project Pages.
def prefix_base(text: str, base: str, suffix: str = "") -> str:
    base = base.rstrip("/")
    if not base:
        return text

    slug = re.escape(base.lstrip("/"))
    quoted = re.compile(
        rf'(?P<pre>["\']|url\(\s*["\']?)'
        rf'(?P<path>/(?!/)(?!{slug}(?:/|$|["\']))[^"\'\)\s]*)',
        re.IGNORECASE,
    )

    def repl(match: re.Match[str]) -> str:
        path = match.group("path")
        # URL path - ignore JS fragments such as "/>" or comment markers.
        if path != "/" and not re.match(r"/[A-Za-z0-9._~%-]", path):
            return match.group(0)
        # Lone slash - keep JS concatenations such as slug + "/" intact.
        if path == "/" and suffix == ".js":
            return match.group(0)
        # Regex flags - /g or /gi after a JS literal are not site paths.
        if suffix == ".js" and re.match(r"/[gimsuyvd]+(?:$|[^A-Za-z0-9._~%/-])", path):
            return match.group(0)
        return f"{match.group('pre')}{base}{path}"

    text = quoted.sub(repl, text)

    escaped_root = re.compile(rf'(["\'])\\/(?!\\/)(?!{slug}(?:\\/|$|["\']))')
    text = escaped_root.sub(rf'\1\\/{base.lstrip("/")}\\/', text)

    # Srcset remainder - HTML/CSS only; a comma + slash in JS is often a comment.
    if suffix in {".html", ".htm", ".css", ".svg", ".xml", ""}:
        srcset_rest = re.compile(rf'(,\s*)/(?!/)(?!{slug}(?:/|$))')
        text = srcset_rest.sub(rf'\1{base}/', text)
    return text


# File rewrite - apply origin + base transforms to one text file.
def rewrite_file(path: Path, base: str) -> None:
    raw = path.read_text(encoding="utf-8", errors="replace")
    rewritten = prefix_base(strip_origin(raw), base, path.suffix.lower())
    path.write_text(rewritten, encoding="utf-8")


# Site copy - duplicate mirror/, rewrite text, and disable Jekyll.
def build_site(out_dir: Path, base: str) -> None:
    if not MIRROR.is_dir():
        raise SystemExit(f"No se encontro la carpeta del espejo: {MIRROR}")

    if out_dir.exists():
        shutil.rmtree(out_dir)
    shutil.copytree(MIRROR, out_dir, ignore=shutil.ignore_patterns("__pycache__"))
    (out_dir / ".nojekyll").write_text("", encoding="utf-8")

    # Listing preview - static shells plus seed, because Pages has no SPA fallback.
    index_path = out_dir / "data" / "listings-index.json"
    if index_path.is_file():
        write_listing_pages(out_dir, index_path)
    if SEED.is_file():
        copy_public_seed(out_dir, SEED)
        portal_data = out_dir / "portal-data"
        portal_data.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(SEED, portal_data / "seed.json")

    for path in out_dir.rglob("*"):
        if path.is_file() and path.suffix.lower() in TEXT_SUFFIXES:
            rewrite_file(path, base)


# Entry point - build _site for the GitHub Pages workflow.
def main() -> None:
    args = parse_args()
    out_dir = Path(args.out).resolve()
    build_site(out_dir, args.base)
    print(f"Preview listo en {out_dir} (base {args.base or '/'})", flush=True)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        sys.exit(130)
