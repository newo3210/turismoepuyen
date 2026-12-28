## ADDED Requirements

### Requirement: Arrival stays sensory
The home SHALL keep the existing video hero and parallax modules.

#### Scenario: Home still opens on the video
- **WHEN** a visitor opens `/`
- **THEN** the hero video module is present and the V2 catalog does not replace it

### Requirement: Large home search
The home SHALL show a large search with rubro, query, and a search action under the hero.

#### Scenario: Stay search opens the lodging directory
- **WHEN** the visitor searches stays for a zone or name
- **THEN** the browser opens `/alojamientos/` with that query

### Requirement: Home coupon grid
The home SHALL show a coupon grid of active published offers.

#### Scenario: Expired or empty coupons stay hidden
- **WHEN** a coupon has stock 0 or an expiry before today
- **THEN** it does not appear on the home grid

### Requirement: Card grids with metadata
Catalog cards SHALL use a grid and show photo, title, rubro or type, zone, and a listing action when the listing is published.

#### Scenario: Published stay card opens the listing
- **WHEN** a published stay card is shown on the home or directory
- **THEN** the visitor can open `/prestadores/<slug>/`

### Requirement: Map preview stays visible
Stay and other mapped directories SHALL keep a visible map preview with the card grid.

#### Scenario: Stay directory shows map and grid
- **WHEN** a visitor opens `/alojamientos/`
- **THEN** the map preview and the card grid are both present

### Requirement: Pages rewrite keeps catalog scripts valid
The GitHub Pages build SHALL prefix site URLs and leave JavaScript regex flags unchanged.

#### Scenario: Home catalog script still parses on project Pages
- **WHEN** `prepare_pages.py` rewrites `mirror/assets/v2-home.js` for `/turismoepuyen`
- **THEN** `.replace(/"/g, "&quot;")` stays a valid regular expression and the home catalog can load

### Requirement: Public provider invitation
The public header SHALL offer "Registrá tu alojamiento" linking to `/portal/`.

#### Scenario: Provider entry uses the public label
- **WHEN** a visitor views a main public page
- **THEN** the header shows "Registrá tu alojamiento" and does not show "Portal Prestadores"
