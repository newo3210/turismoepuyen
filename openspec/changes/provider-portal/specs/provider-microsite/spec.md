## ADDED Requirements

### Requirement: One public listing template
Every published provider SHALL have a public listing rendered from the same template, regardless of rubro. The information architecture and visual rhythm SHALL follow a listing-marketplace page: title row, photo mosaic, two-column body, sticky inquiry card, icon amenity grid, photo tour, map, and host block. Branding, photos, and copy SHALL stay first-party to Turismo Epuyén (no third-party logo, wordmark, or scraped listing media). Stay listings SHALL also show taxonomy fields defined in `listing-taxonomy`.

#### Scenario: Stay and gastronomy share layout
- **WHEN** a visitor opens a stay listing and a gastronomy listing
- **THEN** both use the same layout regions: title, hero photos, host, amenities, offerings, sector photo tour, description, banners, map, coupons, and inquiry/contact rail, with the stay page also showing capacity, sleep cards, and a date inquiry

### Requirement: Editable listing fields
A provider SHALL be able to edit title, hero photos, description, host display name, host avatar, taxonomy tags that apply to their rubro, photo-tour sectors, approximate price, promotional banners, map pin, and contact details.

#### Scenario: Save publishes immediately
- **WHEN** a provider saves a valid listing
- **THEN** the public listing shows those changes without an admin approval step

### Requirement: Hero grid
The listing SHALL present a hero grid of up to 5 photos: one primary and up to four secondary photos.

#### Scenario: Visitor browses hero photos
- **WHEN** a visitor opens a published listing with hero photos
- **THEN** they can view the primary photo and the secondary hero photos

### Requirement: Host block
The listing SHALL show a host block with display name and avatar. The avatar MAY be an uploaded image or a photo URL from a social network supplied by the provider.

#### Scenario: Social avatar URL
- **WHEN** a provider saves a social-network photo URL as host avatar
- **THEN** the public listing shows that image in the host block

### Requirement: Amenities and offerings
The listing SHALL show amenities (comodidades) and offerings (prestaciones) as separate grouped lists built from the catalog items the provider selected in the icon picker.

#### Scenario: Visitor reads what the place offers
- **WHEN** a visitor opens a published listing with selected amenities and offerings
- **THEN** both lists are visible as distinct grouped sections

### Requirement: Photo tour
The public listing SHALL show a photo-tour group only for suggested spaces that have uploaded photos. Spaces without photos SHALL NOT be listed. Stay listings MAY number bedrooms and show optional bed notes.

#### Scenario: Visitor opens the kitchen sector
- **WHEN** a visitor opens a listing that has Cocina / Comedor photos
- **THEN** those photos appear under that sector

#### Scenario: Missing sector is omitted
- **WHEN** a listing has no Exteriores / Vistas photos
- **THEN** the public photo tour does not show that sector

### Requirement: Approximate price
The listing SHALL show an approximate price when the provider saved one. The price is informational. The system SHALL NOT charge the visitor.

#### Scenario: Price is visible and not payable online
- **WHEN** a visitor opens a listing with an approximate price
- **THEN** the price is shown and no checkout or payment form appears

### Requirement: Promotional banners
Each listing MAY show up to 3 promotional banners. Each banner SHALL have an image and optional short promo text and SHALL appear as a visible offer on the listing.

#### Scenario: Banner is visible on the listing
- **WHEN** a provider publishes a banner
- **THEN** visitors see that promotion on the listing

### Requirement: Upload compression and limits
The system SHALL compress images on upload. Limits: 5 hero photos (1 primary + 4 secondary); 8 photo-tour sectors; 6 photos per sector; 3 banners; 1 host avatar. Hero photos, avatar, and banners SHALL NOT count toward sector caps.

#### Scenario: Seventh sector photo is rejected
- **WHEN** a sector already has 6 photos and the provider tries to add another
- **THEN** the system rejects the upload and keeps the existing 6

#### Scenario: Hero photos do not consume sector slots
- **WHEN** a provider replaces a hero photo
- **THEN** sector photo counts stay unchanged

### Requirement: Map pin and contact
The listing SHALL show a map pin when coordinates exist and contact actions (WhatsApp and/or phone and/or email when saved).

#### Scenario: Non-stay inquiry without calendar
- **WHEN** a visitor opens a gastronomy, service, or guide listing
- **THEN** they can send a contact inquiry and do not see a stay availability calendar
