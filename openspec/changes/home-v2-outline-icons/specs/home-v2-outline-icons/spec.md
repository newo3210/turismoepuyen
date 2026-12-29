## ADDED Requirements

### Requirement: Outlined shortcut icons
The home SHALL show favorite amenities and service categories with outlined SVG icons. Those shortcuts SHALL NOT use emoji icons.

#### Scenario: Visitor sees discovery shortcuts
- **WHEN** a visitor reaches the favorite amenities and service categories
- **THEN** each shortcut shows an outlined SVG icon
- **AND** no shortcut icon is an emoji

### Requirement: Unboxed favorite amenities
Each favorite amenity SHALL be a clickable icon and title. It SHALL NOT use a button background or a button outline.

#### Scenario: Visitor views favorite amenities
- **WHEN** a visitor looks at "Especificá tus prestaciones favoritas"
- **THEN** each amenity is an icon plus its title
- **AND** the amenity has no filled button background and no button border

### Requirement: Search without subtitle and later discovery sections
The home search SHALL keep the title "Armá tu visita" and SHALL NOT show the subtitle under it. Favorite amenities and service categories SHALL appear immediately before the Servicios provider grid.

#### Scenario: Visitor reads the home in order
- **WHEN** a visitor scrolls the home after the video
- **THEN** the search shows "Armá tu visita" and the form, without the previous subtitle
- **AND** "Especificá tus prestaciones favoritas" and "Servicios por categoría" appear just before the Servicios cards
