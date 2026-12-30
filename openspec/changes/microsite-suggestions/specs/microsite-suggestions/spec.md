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
