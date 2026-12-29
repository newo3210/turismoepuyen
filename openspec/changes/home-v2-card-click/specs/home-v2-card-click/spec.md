## ADDED Requirements

### Requirement: One header contact entry
The public header SHALL keep the Contacto menu link and SHALL NOT show a Contactenos button.

#### Scenario: Visitor reads the header
- **WHEN** a visitor opens the home
- **THEN** the header shows Contacto
- **AND** the header does not show Contactenos

### Requirement: Whole card opens the listing
Stay, food, activity, service, and itinerary cards SHALL open their destination from a click on the card. Those cards SHALL NOT show an action button.

#### Scenario: Visitor clicks a stay card
- **WHEN** a visitor clicks a stay card outside the photo dots
- **THEN** the listing opens
- **AND** the card has no "Consultar disponibilidad" button

### Requirement: Coupon ticket hover
A coupon banner SHALL show a vertical ticket cut when the visitor hovers or focuses it.

#### Scenario: Visitor points at a coupon
- **WHEN** a coupon banner is hovered or focused
- **THEN** a vertical dashed cut and side notches appear
