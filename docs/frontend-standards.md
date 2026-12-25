# Frontend Standards — Turismo Epuyén

## Stack (current)

- Static HTML pages under `mirror/` (often Elementor-exported markup).
- Vanilla JS modules in `mirror/assets/` (no React/Vue/Next today).
- CSS co-located as page/feature stylesheets (e.g. `home-parallax.css`).
- Directory UX: `directorio.js` fetches JSON and renders cards + Leaflet/map UI in-page.

## Conventions

- Prefer small, named functions with section comments in hand-written JS.
- Escape user-facing strings when injecting HTML (`escapeHtml` pattern in `directorio.js`).
- Keep public copy in Spanish; code comments in English for new hand-written JS.
- Do not rely on WordPress admin or PHP at runtime — the shipped site is static files.
- Cache-bust asset URLs when changing shared CSS/JS referenced from multiple HTML files.
- Mobile and desktop both matter; parallax/sticky behaviors often gate on desktop media queries.

## Directories (listings)

- Data: `mirror/data/alojamientos.json`, `gastronomia.json`, `servicios.json`.
- Shape (informal): `kind`, `items[]` with `id`, `name`, `categories`, contact, geo, `image`.
- Pages: `/alojamientos/`, `/gastronomia/`, `/servicios/`, `/guias/` (Guías may be HTML-only without JSON yet).

## Out of scope until portal change

- Authenticated provider dashboards
- Image upload UI
- Coupon editors
- SPA frameworks (unless an approved OpenSpec change introduces them)
