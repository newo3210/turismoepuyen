## ADDED Requirements

### Requirement: Directory search
Each public directory page (stays, gastronomy, services, guides) SHALL provide a search field that matches listing title, zone, and description text.

#### Scenario: Search by name
- **WHEN** a visitor types a published listing title in the directory search
- **THEN** the results include that listing and hide non-matching listings

### Requirement: Two-level stay filters
The stays directory SHALL provide two filter levels from the listing taxonomy: (1) property type and place type; (2) attributes. Attribute filters SHALL include max guests, bedrooms, beds, bathrooms, stay-rule flags, host language, location highlights, amenities, availability dates, and approximate price when those values exist.

#### Scenario: Filter by property type
- **WHEN** a visitor filters stays by Cabaña
- **THEN** only published stays with property type Cabaña remain visible

#### Scenario: Filter stays by amenity
- **WHEN** a visitor filters stays by an amenity that only some listings have
- **THEN** only matching published listings remain visible

#### Scenario: Filter stays by available dates
- **WHEN** a visitor selects a date range on the stays directory
- **THEN** listings with overlapping unavailable or confirmed nights are hidden

#### Scenario: Filter by guest capacity
- **WHEN** a visitor sets minimum guests to 4
- **THEN** stays with max guests below 4 are hidden

### Requirement: Non-stay filters
Gastronomy, services, and guides directories SHALL filter by category, zone, and the reduced amenity subset defined in the taxonomy. They SHALL NOT show stay-only filters (bedrooms, beds, property type).

#### Scenario: Food directory has no bedroom filter
- **WHEN** a visitor opens the gastronomy directory filters
- **THEN** bedroom and bed filters are not shown

### Requirement: Result cards
Search results SHALL show the primary hero photo, title, approximate price when present, and a short location line, and SHALL open the listing on click when published. Stay cards SHALL also show max guests and property type when present.

#### Scenario: Card opens listing
- **WHEN** a visitor clicks a published result card
- **THEN** they land on `/prestadores/<slug>/`
