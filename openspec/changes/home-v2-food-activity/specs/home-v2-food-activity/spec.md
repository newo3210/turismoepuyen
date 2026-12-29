## ADDED Requirements

### Requirement: Coupon press motion
A coupon banner SHALL shrink slightly on hover and keyboard focus, and SHALL keep the vertical ticket cut.

#### Scenario: Visitor points at a coupon
- **WHEN** a coupon banner is hovered or focused
- **THEN** the banner scales down slightly
- **AND** the vertical dashed cut remains visible

### Requirement: Food listings show food photos
Published food cards, the gastronomy directory, and food microsites SHALL use food photographs.

#### Scenario: Visitor opens Dónde comer
- **WHEN** a food card or a food microsite is shown
- **THEN** its main photo is a food photograph stored with the site

### Requirement: Qué hacer shows activities as tall banners
The home Qué hacer section SHALL list the published activities as horizontal banners. Those banners SHALL be taller than a coupon and SHALL NOT list services or guides. Each banner SHALL use the activity-card treatment: the photo covers the whole banner and is cropped to fit, with the title and excerpt overlaid on the photograph.

#### Scenario: Visitor reads Qué hacer
- **WHEN** the home catalog finishes loading
- **THEN** Qué hacer shows Senderismo, Pesca, and the other published activities
- **AND** the home does not show a Servicios card grid
- **AND** each activity banner is a horizontal row
- **AND** each activity photo covers the full banner
- **AND** the title and excerpt sit on top of that photo

### Requirement: Itineraries precede coupons
Editorial itineraries SHALL appear before Ofertas y cupones.

#### Scenario: Visitor scrolls the home
- **WHEN** the visitor passes the discovery sections
- **THEN** Itinerarios Editoriales appears before Ofertas y cupones
