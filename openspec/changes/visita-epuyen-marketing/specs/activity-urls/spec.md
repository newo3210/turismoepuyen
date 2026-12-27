## ADDED Requirements

### Requirement: Stable URL for each current activity
Each activity currently shown only as a card on `/actividades/` SHALL have a stable public URL that can be used as a catalog destination URL and as a `ViewContent` page. Activities that already have their own page SHALL keep that page.

#### Scenario: Card-only activity gets a page
- **WHEN** a visitor opens the stable URL created for Pesca, Molino Harinero, or Piedra Pintada
- **THEN** the page shows that activity title and description, and is distinct from the other activities

#### Scenario: Existing activity page stays canonical
- **WHEN** a visitor opens `/senderismo/` or `/laguna-las-mercedes/`
- **THEN** that existing page remains the public destination URL for that activity

### Requirement: Activity index links to stable URLs
The `/actividades/` index SHALL link each activity card to its stable public URL.

#### Scenario: Index card opens the activity page
- **WHEN** a visitor activates the Piedra Pintada card on `/actividades/`
- **THEN** the visitor lands on the stable Piedra Pintada URL
