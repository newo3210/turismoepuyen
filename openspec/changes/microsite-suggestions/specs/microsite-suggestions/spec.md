## ADDED Requirements

### Requirement: Cross-linked suggestion groups
Each listing microsite SHALL show suggestion groups at the bottom of the page. Groups for other rubros SHALL be chosen by distance and SHALL come before the group for the same rubro, which SHALL be chosen by similarity.

#### Scenario: Stay microsite
- **WHEN** a visitor opens a stay microsite
- **THEN** the groups are Dónde comer by distance, Qué hacer by distance, and Dónde dormir by similarity

#### Scenario: Food microsite
- **WHEN** a visitor opens a food microsite
- **THEN** the groups are Dónde dormir by distance, Qué hacer by distance, and Dónde comer by similarity

### Requirement: Expanding nearby radius
Nearby selection SHALL start with a 600 m radius and SHALL widen it only while fewer than three candidates are inside.

#### Scenario: Enough candidates nearby
- **WHEN** three or more candidates are within 600 m
- **THEN** the group shows the three nearest and reports a 600 m radius

#### Scenario: Too few candidates nearby
- **WHEN** fewer than three candidates are within 600 m
- **THEN** the radius widens and the group reports the widened reach

#### Scenario: Listing without coordinates
- **WHEN** the current listing has no coordinates
- **THEN** the groups still show suggestions and show no distances

### Requirement: Similar suggestions
Same-rubro suggestions SHALL rank listings that share attributes with the current listing first.

#### Scenario: Shared food category
- **WHEN** another food listing shares a category with the current one
- **THEN** it ranks above a listing with an unrelated category

### Requirement: Safe suggestions
Suggestions SHALL exclude the current listing, unpublished listings, and disabled providers.

#### Scenario: Unpublished neighbor
- **WHEN** a nearby listing is unpublished
- **THEN** it does not appear in any group

### Requirement: Compact suggestion cards
Suggestions SHALL appear in one titled section with a tab per group and a link to the full directory. Each suggestion SHALL use a compact horizontal card with a link-style action. Desktop SHALL show three cards in a row and mobile SHALL show a horizontally scrollable row.

#### Scenario: Switching tabs
- **WHEN** a visitor selects another tab
- **THEN** only that group's cards are visible and the selection survives a repaint of the microsite

#### Scenario: Missing catalog data
- **WHEN** the catalog has no opening hours or duration for a suggestion
- **THEN** the card shows no open badge and no duration

### Requirement: Match flag
Each suggestion card SHALL show a flag with up to two reasons that explain why it was suggested.

#### Scenario: Shared pet policy
- **WHEN** the current stay and a suggested stay both accept pets
- **THEN** the flag says that the suggestion also accepts pets

### Requirement: Cross-sell tracking attributes
Each suggestion card SHALL expose `data-category`, `data-id`, `data-source="cross_sell"`, and `data-preference-match`.

#### Scenario: Shared lake view
- **WHEN** a stay is suggested because both stays are on the waterfront
- **THEN** `data-preference-match` contains `vista-lago`
