## ADDED Requirements

### Requirement: Canonical catalog, no third-party scrape
The system SHALL ship a first-party catalog of listing tags, filters, amenities, offerings, and photo-sector types. The catalog SHALL be stored in this repository. The system SHALL NOT scrape Airbnb or any other third-party site to obtain those labels.

#### Scenario: Catalog is local
- **WHEN** the portal or a public listing loads filter or amenity options
- **THEN** the options come from the repository catalog, not from a live third-party fetch

### Requirement: Stay property and place type
A stay listing SHALL record one property type from: Casa, Cabaña, Departamento, Apart hotel, Hostel, Camping / Glamping. A stay listing SHALL record one place type from: Alojamiento entero, Habitación privada.

#### Scenario: Stay editor requires property type
- **WHEN** a stay provider saves a listing without a property type
- **THEN** the system rejects the save

### Requirement: Stay capacity numbers
A stay listing SHALL record max guests, bedroom count, bathroom count, and bed inventory. Each bed entry SHALL have a type from: matrimonial, individual, sofá cama, and a quantity.

#### Scenario: Capacity is visible on the listing
- **WHEN** a visitor opens a published stay listing
- **THEN** they see max guests, bedrooms, beds, and bathrooms

### Requirement: Stay rules and booking flags
A stay listing SHALL allow these flags: Acepta mascotas, Apto niños/familias, Cancelación gratuita, Check-in autónomo (caja de seguridad / cerradura inteligente). The listing SHALL allow one or more host languages.

#### Scenario: Pet filter
- **WHEN** a visitor filters stays by Acepta mascotas
- **THEN** only published stays with that flag remain visible

### Requirement: Location highlight tags
A stay listing MAY include location highlights from: Frente al lago/río, Vistas increíbles, En el bosque/montaña, Céntrico.

#### Scenario: Waterfront filter
- **WHEN** a visitor filters stays by Frente al lago/río
- **THEN** only published stays tagged with that highlight remain visible

### Requirement: Selectable icon catalog in the editor
The provider editor SHALL present filters, amenities, and offerings as selectable on-screen options with icons, in a marketplace-style picker. The provider SHALL toggle catalog items on or off. The system SHALL persist the selected ids, group them, and expose them on the public listing and in directory search/filters. Free-text extras MAY be added but SHALL NOT replace catalog ids.

#### Scenario: Provider selects amenities with icons
- **WHEN** a stay provider opens the listing editor
- **THEN** amenities and offerings appear as selectable icon options grouped by catalog category

#### Scenario: Selected items feed search
- **WHEN** a provider selects Wifi and the listing is published
- **THEN** the public listing shows Wifi and the stays directory can filter by Wifi

### Requirement: Grouped amenities and offerings
Stay amenities and offerings SHALL be chosen from the catalog groups below. The editor and the public listing SHALL show them grouped so a visitor can scan them. Providers SHALL select from the catalog; free-text extras MAY be added but SHALL NOT replace catalog ids.

Catalog groups:
- Esenciales / Conectividad: Wifi, Wifi con espacio de teletrabajo, Calefacción tiro balanceado, Calefacción a leña, Losa radiante, Aire acondicionado, TV, Smart TV, Ropa blanca y toallas
- Cocina y comedor: Cocina completa, Microondas, Pava eléctrica, Heladera/Frigobar, Vajilla, Parrilla / Chulengo / Quincho
- Exterior y recreación: Estacionamiento gratuito en el predio, Pileta, Jacuzzi / Hidromasaje, Jardín o patio privado, Fogón
- Accesibilidad: Entrada sin escalones, Puertas anchas (más de 81 cm), Estacionamiento accesible, Barras de seguridad en el baño
- Seguridad: Detector de monóxido de carbono, Detector de humo, Matafuegos, Botiquín
- Servicios extra / prestaciones: Desayuno incluido, Limpieza, Transfer, Préstamo de bicicletas o kayaks

#### Scenario: Grouped display
- **WHEN** a visitor opens a stay listing with amenities from more than one group
- **THEN** the amenities appear under their group headings

### Requirement: Non-stay catalog subset
Gastronomy, service, and guide listings SHALL use the same editor chrome. Stay-only fields (property type, place type, bedrooms, beds, bathrooms, stay rules) SHALL be hidden. Those rubros SHALL use a reduced catalog: Wifi, Estacionamiento, Accesibilidad items, host languages, and Servicios extra when relevant.

#### Scenario: Gastronomy editor hides bedroom counts
- **WHEN** a gastronomy provider opens the editor
- **THEN** bedroom, bed, and bathroom capacity fields are not shown

### Requirement: Hero photo set
A listing SHALL support a hero set of up to 5 photos: 1 primary photo used on search cards and 4 secondary photos shown in the listing hero grid. Hero photos SHALL NOT count toward sector photo caps.

#### Scenario: Search card uses primary hero photo
- **WHEN** a published listing has a primary hero photo
- **THEN** the directory card shows that photo

#### Scenario: Sixth hero photo is rejected
- **WHEN** a provider already has 5 hero photos and tries to add another hero photo
- **THEN** the system rejects the upload

### Requirement: Optional photo tour by suggested spaces
The editor SHALL prompt the provider to upload photos of suggested spaces: Living / Estar, Cocina / Comedor, Dormitorio, Baño, Exteriores / Vistas, Zonas comunes / Extras. Uploading photos for a space SHALL be optional. If the provider uploads photos for a space, the public listing SHALL show that space as a catalogued photo-tour group. If the provider uploads no photos for a space, that space SHALL NOT appear on the public listing. Dormitorio spaces MAY be numbered (Dormitorio 1, Dormitorio 2, …) and MAY record which beds are in that room. Automatic AI classification of photos is out of scope for v1.

#### Scenario: Empty space is hidden
- **WHEN** a published listing has no Baño photos
- **THEN** the public photo tour does not list a Baño group

#### Scenario: Uploaded space is catalogued
- **WHEN** a provider uploads photos requested for Cocina / Comedor
- **THEN** the public listing shows those photos under Cocina / Comedor

#### Scenario: Bedroom tour shows bed note
- **WHEN** a visitor opens the photo tour for Dormitorio 1 that has a bed note
- **THEN** the sector shows the photos and the bed note
