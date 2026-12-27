## ADDED Requirements

### Requirement: Microsites recommend complementary rubros
Every published microsite SHALL show a team recommendation block with offers from complementary rubros. A stay listing SHALL recommend food and things to do. A food listing SHALL recommend stays and things to do. A guide or service listing SHALL recommend stays, food, or destination pages. The block SHALL NOT recommend the current listing and SHALL NOT link to unpublished listings.

#### Scenario: Stay microsite recommends food and activities
- **WHEN** a visitor opens a published stay microsite
- **THEN** the page shows at least one food recommendation and one things-to-do recommendation when such published offers exist

#### Scenario: Current listing is excluded
- **WHEN** recommendations are built for a microsite
- **THEN** the current slug is absent from the recommendation links

### Requirement: Deterministic team ranking
Recommendations SHALL prefer the same zone when zone data exists, then other published complementary offers. Each complementary group SHALL show at most three items. Tourism MAY pin seasonal recommendations; a provider SHALL NOT remove a neighbor from another provider's public recommendation block in v1.

#### Scenario: Same zone ranks first
- **WHEN** a stay and a food listing share a zone and both are published
- **THEN** that food listing appears in the stay recommendation block ahead of food listings from other zones, unless Tourism pinned a different seasonal set

### Requirement: Destination pages also cross-sell the visit
Each destination page and the Visita Epuyén hub SHALL link to complementary published offers so a visitor who arrived for an activity can reach lodging and food.

#### Scenario: Activity page links to stay and food
- **WHEN** a visitor opens a destination page for an attraction
- **THEN** the page shows links to published lodging and food offers when those offers exist

### Requirement: Cross-offer clicks are measurable
After consent, a click from a recommendation block to another listing or destination page SHALL send a `CrossOfferClick` event that includes the source ID and the target ID.

#### Scenario: Click from stay to food is measured
- **WHEN** a consenting visitor on a stay microsite opens a recommended food listing
- **THEN** a `CrossOfferClick` event is sent with the stay slug as source and the food slug as target
