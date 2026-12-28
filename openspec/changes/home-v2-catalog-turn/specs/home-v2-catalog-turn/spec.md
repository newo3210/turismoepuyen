## ADDED Requirements

### Requirement: Home keeps header and video only
The home SHALL keep the current site header and the video hero. Old parallax content modules SHALL NOT remain on the home.

#### Scenario: Visitor opens the home
- **WHEN** a visitor opens `/`
- **THEN** the header and video hero are present
- **AND** the header mobile menu markup remains available
- **AND** the old modules `#destacados-epuyen`, `#mapa-epuyen`, `#donde-alojarse`, `#video-cultura`, `#conoce-epuyen`, `#piedra-pintada`, `#encuentro-artesanos-mod`, and `#porque-epuyen` are absent

### Requirement: Map then provider grids
After the video hero, the home SHALL show a map preview and then provider card grids in the lodging-directory aesthetic.

#### Scenario: Catalog order after the video
- **WHEN** a visitor scrolls past the home video
- **THEN** the large search appears, then a map with provider pins, then card grids titled "Dónde dormir", "Dónde comer", "Qué hacer", and "Servicios"

### Requirement: Editorial itineraries and series agenda
The home SHALL include the Editorial Itineraries and the Series and Comarca Agenda after the provider grids.

#### Scenario: Visitor continues past the catalog
- **WHEN** a visitor scrolls past the provider grids and coupons
- **THEN** "Itinerarios Editoriales" and "Agenda en Serie y Comarcal" are present in that order

### Requirement: Institutional home footer
The home SHALL end with the shared institutional footer, including social links and a service registration button.

#### Scenario: Footer closes the home
- **WHEN** a visitor reaches the end of the home
- **THEN** the footer shows Instagram `@turismoepuyen`, Facebook, contact data from the current site, and a "Registrá tu servicio" link to `/portal/`
