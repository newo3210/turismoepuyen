## ADDED Requirements

### Requirement: Public Visita Epuyén hub
The site SHALL publish a Spanish hub page for Visita Epuyén with three visitor blocks: where to stay, where to eat, and what to do. Each block SHALL link to published offers or destination pages. The hub SHALL be reachable from the public home or main navigation.

#### Scenario: Visitor opens the hub
- **WHEN** a visitor opens the Visita Epuyén hub
- **THEN** the page shows the three blocks and at least one link in each block when published inventory exists

### Requirement: Hub is a destination landing
The hub SHALL identify Epuyén as the destination. After consent, opening the hub SHALL send `ViewContent` with destination ID `dest-epuyen`.

#### Scenario: Hub view is measured
- **WHEN** a consenting visitor opens the hub
- **THEN** a `ViewContent` event is sent with `content_ids` containing `dest-epuyen`

### Requirement: Itineraries combine rubros
The hub SHALL offer at least two editorial itineraries. Each itinerary SHALL include at least one stay or lodging link, one food link, and one things-to-do link, using published offers or destination pages. Itineraries SHALL NOT take payment or create a packaged booking.

#### Scenario: Itinerary shows the three parts of the visit
- **WHEN** a visitor opens an itinerary on the hub
- **THEN** the itinerary shows lodging, food, and things to do, and does not show a checkout or payment form
