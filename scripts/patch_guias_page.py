# Create Guías page (Actividades-style cards) and insert Guías in the site menu.
from __future__ import annotations

import re
from pathlib import Path

MIRROR = Path(__file__).resolve().parents[1] / "mirror"
SRC = MIRROR / "actividades" / "index.html"
OUT_DIR = MIRROR / "guias"
OUT = OUT_DIR / "index.html"

# Guide cards - sticky tarjetones like Actividades, from the services padrón.
CARDS = """
<!-- guias-cards:start -->
<section class="actividades-cards" id="guias-listado" aria-label="Guías en Epuyén">
  <section class="actividades-cards__pair" data-page-story data-beats="2" data-hold="0.35" data-pace="1.15">
    <div class="actividades-cards__stage" data-page-story-pin>
      <div class="actividades-cards__inner">
        <div class="actividades-cards__grid">
          <article class="actividades-cards__card actividades-cards__card--teal">
            <div class="actividades-cards__photo" data-story-beat="0">
              <img src="https://turismoepuyen.com.ar/wp-content/uploads/2024/05/lago-epuyen.jpg" alt="Puerto Bonito Aventura" loading="lazy" decoding="async">
            </div>
            <div class="actividades-cards__body">
              <p class="actividades-cards__num" data-story-beat="1">01</p>
              <h3 class="actividades-cards__title" data-story-beat="1">Puerto Bonito Aventura</h3>
              <p class="actividades-cards__excerpt" data-story-beat="1">Guía local en Puerto Bonito para recorrer el lago y armar salidas de aventura en Epuyén.</p>
            </div>
          </article>
          <article class="actividades-cards__card actividades-cards__card--green">
            <div class="actividades-cards__photo" data-story-beat="0">
              <img src="https://turismoepuyen.com.ar/wp-content/uploads/2024/04/conocenos.webp" alt="Rossi Paola Andrea" loading="lazy" decoding="async">
            </div>
            <div class="actividades-cards__body">
              <p class="actividades-cards__num" data-story-beat="1">02</p>
              <h3 class="actividades-cards__title" data-story-beat="1">Rossi Paola Andrea</h3>
              <p class="actividades-cards__excerpt" data-story-beat="1">Guía de turismo residente para conocer senderos, miradores y la historia de Epuyén.</p>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>
  <section class="actividades-cards__pair" data-page-story data-beats="2" data-hold="0.35" data-pace="1.15">
    <div class="actividades-cards__stage" data-page-story-pin>
      <div class="actividades-cards__inner">
        <div class="actividades-cards__grid">
          <article class="actividades-cards__card actividades-cards__card--teal">
            <div class="actividades-cards__photo" data-story-beat="0">
              <img src="https://turismoepuyen.com.ar/wp-content/uploads/2024/04/actividades-1.jpeg" alt="Trekking Epuyen" loading="lazy" decoding="async">
            </div>
            <div class="actividades-cards__body">
              <p class="actividades-cards__num" data-story-beat="1">03</p>
              <h3 class="actividades-cards__title" data-story-beat="1">Trekking Epuyen</h3>
              <p class="actividades-cards__excerpt" data-story-beat="1">Trekking y caminatas guiadas por el Parque Municipal y los alrededores de Epuyén.</p>
            </div>
          </article>
          <article class="actividades-cards__card actividades-cards__card--green">
            <div class="actividades-cards__photo" data-story-beat="0">
              <img src="https://turismoepuyen.com.ar/wp-content/uploads/2024/04/actividades-1.jpeg" alt="Verdasco Antonela" loading="lazy" decoding="async">
            </div>
            <div class="actividades-cards__body">
              <p class="actividades-cards__num" data-story-beat="1">04</p>
              <h3 class="actividades-cards__title" data-story-beat="1">Verdasco Antonela</h3>
              <p class="actividades-cards__excerpt" data-story-beat="1">Guía de turismo residente para acompañar visitas y recorridos por la Comarca.</p>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>
</section>
<!-- guias-cards:end -->
"""

NAV_DESKTOP = (
    '<li id="menu-item-guias" class="menu-item menu-item-type-post_type '
    'menu-item-object-page menu-item-guias"><a href="https://turismoepuyen.com.ar/guias/" '
    'class="menu-link">Guías</a></li>\n'
)
NAV_FOOT = (
    '<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-guias">'
    '<a href="https://turismoepuyen.com.ar/guias/" class="menu-link">Guías</a></li>\n'
)

# Actividades menu rows - insert Guías immediately after each one.
ACTIVIDADES_LI = re.compile(
    r'(<li(?=[^>]*menu-item-677)[^>]*>\s*'
    r'<a href="https://turismoepuyen\.com\.ar/actividades/"[^>]*>Actividades</a></li>\n)',
    re.M,
)


# Page scaffold - clone Actividades chrome, swap title/cards, drop video and carousel.
def build_page() -> None:
    html = SRC.read_text(encoding="utf-8")
    html = html.replace(
        "<title>Actividades &#8211; Turismo Epuyén</title>",
        "<title>Guías &#8211; Turismo Epuyén</title>",
    )
    html = html.replace(
        "https%3A%2F%2Fturismoepuyen.com.ar%2Factividades%2F",
        "https%3A%2F%2Fturismoepuyen.com.ar%2Fguias%2F",
    )
    html = html.replace(
        'rel="canonical" href="https://turismoepuyen.com.ar/actividades/"',
        'rel="canonical" href="https://turismoepuyen.com.ar/guias/"',
    )
    html = html.replace("page page-id-599", "page page-id-guias")
    html = html.replace("elementor-page-599", "elementor-page-guias")
    html = html.replace('data-elementor-id="599"', 'data-elementor-id="guias"')
    html = html.replace("elementor elementor-599", "elementor elementor-guias")
    html = html.replace('id="post-599"', 'id="post-guias"')
    html = html.replace("post-599 page", "post-guias page")
    html = html.replace(
        ">Actividades</h1>",
        ">Guías</h1>",
    )
    html = re.sub(
        r"<!-- actividades-cards:start -->[\s\S]*?<!-- actividades-cards:end -->\s*",
        CARDS.strip() + "\n",
        html,
        count=1,
    )
    # Drop the photo carousel that follows the Actividades cards.
    html = re.sub(
        r'<section class="elementor-section elementor-top-section elementor-element '
        r'elementor-element-ad9b2ac[\s\S]*?</section>\s*',
        "",
        html,
        count=1,
    )
    # Clear Actividades current-menu state, then mark Guías as current.
    html = html.replace(
        "current-menu-item page_item page-item-599 current_page_item menu-item-677",
        "menu-item-677",
    )
    html = html.replace(
        'href="https://turismoepuyen.com.ar/actividades/" aria-current="page" class="menu-link">Actividades',
        'href="https://turismoepuyen.com.ar/actividades/" class="menu-link">Actividades',
    )
    html = html.replace(
        'menu-item-guias"><a href="https://turismoepuyen.com.ar/guias/" class="menu-link">Guías</a>',
        'menu-item-guias current-menu-item"><a href="https://turismoepuyen.com.ar/guias/" '
        'aria-current="page" class="menu-link">Guías</a>',
    )
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    OUT.write_text(html, encoding="utf-8")
    print("wrote", OUT)


# Site nav - Guías right after Actividades on visitor-facing HTML pages.
def insert_nav() -> None:
    changed = 0

    def inject(match: re.Match[str]) -> str:
        block = match.group(1)
        if 'id="menu-item-677"' in block:
            return block + NAV_DESKTOP
        return block + NAV_FOOT

    for path in MIRROR.rglob("*.html"):
        rel = path.relative_to(MIRROR).as_posix()
        if rel.startswith("wp-json/") or "/feed/" in rel:
            continue
        text = path.read_text(encoding="utf-8")
        if "menu-item-guias" in text:
            continue
        new_text, n = ACTIVIDADES_LI.subn(inject, text)
        if n:
            path.write_text(new_text, encoding="utf-8")
            changed += 1
    print("nav files", changed)


def main() -> None:
    build_page()
    insert_nav()
    # Guías page itself needs the item if build ran before nav insert.
    page = OUT.read_text(encoding="utf-8")
    if "menu-item-guias" not in page:
        page, _ = ACTIVIDADES_LI.subn(
            lambda m: m.group(1)
            + (
                NAV_DESKTOP
                if 'id="menu-item-677"' in m.group(1)
                else NAV_FOOT
            ),
            page,
        )
    page = page.replace(
        'menu-item-guias"><a href="https://turismoepuyen.com.ar/guias/" class="menu-link">Guías</a>',
        'menu-item-guias current-menu-item"><a href="https://turismoepuyen.com.ar/guias/" '
        'aria-current="page" class="menu-link">Guías</a>',
    )
    OUT.write_text(page, encoding="utf-8")
    print("guias current-menu done")


if __name__ == "__main__":
    main()
