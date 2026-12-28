## ADDED Requirements

### Requirement: Keep listing pages
Public directory pages for stays, gastronomy, services, and guides SHALL remain the index. Each page SHALL include search and filters. Each listed provider with a published listing SHALL link to that listing.

#### Scenario: Directory card opens listing
- **WHEN** a visitor clicks a published provider on `/alojamientos/`, `/gastronomia/`, `/servicios/`, or `/guias/`
- **THEN** they land on that provider's listing

#### Scenario: GitHub Pages listing URL is a real file
- **WHEN** a visitor opens a published listing from the GitHub Pages preview under `/turismoepuyen/`
- **THEN** `/turismoepuyen/prestadores/<slug>/` returns the listing page instead of HTTP 404

### Requirement: Seed from current inventory
The system SHALL import the current 30 stays, 19 gastronomy items, 8 services, and 4 guides as provider records and draft or published listings using existing name, contact, geo, and image when present.

#### Scenario: Seeded stay appears in directory
- **WHEN** seed import completes
- **THEN** each current stay id exists as a provider record linked from the stays directory

### Requirement: Unpublished providers stay listed without a live listing
If a provider is unpublished or disabled, the directory SHALL NOT link to a live listing. The card MAY remain as contact-only using last public directory fields.

#### Scenario: Unpublished card does not expose hidden content
- **WHEN** a visitor clicks a directory card whose listing is unpublished
- **THEN** they are not sent to a public listing URL that exposes unpublished content
