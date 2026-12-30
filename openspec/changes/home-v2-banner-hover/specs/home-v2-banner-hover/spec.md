## ADDED Requirements

### Requirement: Activity banners move on hover
Each Qué hacer banner SHALL move on mouse hover and keyboard focus. The cropped photograph SHALL shift inside the banner during that motion. Visitors who prefer reduced motion SHALL see the banner stay still.

#### Scenario: Visitor points at an activity banner
- **WHEN** an activity banner is hovered or focused
- **THEN** the banner lifts
- **AND** the photograph scales slightly inside the banner
- **AND** the title and excerpt stay on the photograph

#### Scenario: Visitor prefers reduced motion
- **WHEN** the visitor prefers reduced motion
- **THEN** the activity banner does not lift or scale its photograph
