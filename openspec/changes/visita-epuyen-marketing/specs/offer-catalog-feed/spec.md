## ADDED Requirements

### Requirement: Feed from published inventory
The system SHALL generate catalog feed files from published listings and destination records. Each listing item ID SHALL be the listing `slug`. Each destination item ID SHALL be the stable destination ID. Unpublished or disabled listings SHALL be omitted.

#### Scenario: Published stay appears in the stay feed
- **WHEN** the stay feed is generated and `amaike` is published
- **THEN** the feed contains an item whose ID is `amaike` and whose URL is the public microsite path for that slug

#### Scenario: Unpublished listing is omitted
- **WHEN** a listing is unpublished
- **THEN** the generated feeds do not include that slug

### Requirement: Required catalog fields
Each listing feed item SHALL include ID, title, description, absolute microsite URL, and absolute primary image URL. Each destination feed item SHALL include ID, name, resolvable address for Epuyén, Chubut, Argentina, absolute page URL, at least one absolute image URL, and at least one destination type.

#### Scenario: Destination item has address and image
- **WHEN** the destination feed is generated
- **THEN** the `dest-epuyen` item includes name, Epuyén address fields, a public URL, and an image URL

### Requirement: Separate inventories by offer kind
Stay listings SHALL be eligible for the hotel or stay feed. Destination pages SHALL be eligible for the destination feed. Food, service, and guide listings SHALL be eligible for the complementary offers feed, using the same slug IDs.

#### Scenario: Food listing is not written as a hotel
- **WHEN** feeds are generated
- **THEN** a published food slug appears in the complementary offers feed and does not appear as a hotel ID in the stay feed

### Requirement: Feed generation is repeatable
Feed generation SHALL be runnable from repository data without calling Meta. Output files SHALL be deterministic for the same published inventory, ignoring generation timestamps if present.

#### Scenario: Same inventory yields same IDs
- **WHEN** feed generation runs twice on the same published inventory
- **THEN** both outputs contain the same item IDs and URLs
