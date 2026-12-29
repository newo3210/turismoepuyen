## ADDED Requirements

### Requirement: Differentiated category cards
The home and the stay, food, and guide directories SHALL render stay cards, food cards, and activity cards with different layouts. Service cards SHALL keep the current generic layout.

#### Scenario: Visitor compares the three home categories
- **WHEN** a visitor opens the home
- **THEN** Dónde dormir cards use the stay layout
- **AND** Dónde comer cards use the food layout
- **AND** Qué hacer cards use the activity poster layout

### Requirement: Stay card content
A stay card SHALL show a photo, a type and zone badge when those values exist, capacity and available amenities, the published price when present, and a primary action labeled "Consultar disponibilidad".

#### Scenario: Visitor reads a published stay
- **WHEN** a published stay has a type, zone, guest count, and price
- **THEN** the card shows those values from the catalog
- **AND** the card does not show a rating unless the catalog has one

### Requirement: Food card content
A food card SHALL show a photo banner, the business name, category pills from the catalog, the zone, and a primary action. When a WhatsApp number exists, the primary action SHALL open that WhatsApp chat. The card SHALL NOT claim that the business is open unless hours exist in the catalog.

#### Scenario: Visitor reads a published food listing
- **WHEN** a published food listing has categories and a WhatsApp number
- **THEN** the card shows those categories
- **AND** the primary action opens WhatsApp

### Requirement: Activity card content
An activity card SHALL use a full-bleed photo with a readable title, the available category and zone, the published price or "Consultar precio", and a primary action labeled "Ver Experiencia".

#### Scenario: Visitor reads a published guide
- **WHEN** a published guide has a title, zone, and price
- **THEN** the poster shows those values
- **AND** duration and difficulty stay hidden when the catalog has none

### Requirement: Catalog tracking attributes
Each stay, food, and activity card and its primary action SHALL include `data-category` and `data-id`. `data-category` SHALL be `alojamiento`, `gastronomia`, or `actividades`.

#### Scenario: A later catalog event reads the card
- **WHEN** a visitor sees a stay, food, or activity card
- **THEN** the card and its primary action expose `data-category` and `data-id`
