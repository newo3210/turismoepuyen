## ADDED Requirements

### Requirement: Coupon banners
The home SHALL show active coupons as narrow horizontal image banners. Each banner SHALL overlay the coupon title and expiry on the right side of the image. The banner SHALL NOT show a button.

#### Scenario: Visitor reaches offers
- **WHEN** a visitor scrolls to "Ofertas y cupones"
- **THEN** each coupon is a wide, short image banner
- **AND** the banner shows the title and the expiry over the photo
- **AND** the banner has no button

### Requirement: Favorite amenities and service categories
The home SHALL show a favorite-amenities section and a service-category rail after the search.

#### Scenario: Visitor picks a favorite amenity
- **WHEN** a visitor chooses a favorite amenity pill
- **THEN** the lodging directory opens with that amenity selected

#### Scenario: Visitor picks a service category
- **WHEN** a visitor chooses a service category
- **THEN** the services directory opens filtered or searched by that category

### Requirement: Nearby search
The home search field SHALL be labeled "Zona, nombre o lugar" and SHALL offer "Mi lugar" for a geolocated nearby search.

#### Scenario: Visitor searches from the current location
- **WHEN** a visitor chooses "Mi lugar" and the browser shares a position
- **THEN** the selected directory opens ordered by distance from that position

#### Scenario: Location is unavailable
- **WHEN** a visitor chooses "Mi lugar" and the browser does not share a position
- **THEN** the home stays on the search and explains that the location was not available
