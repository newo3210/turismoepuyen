## ADDED Requirements

### Requirement: Shared measurement on public surfaces
After consent, every public marketing page, directory, destination page, Visita Epuyén page, and published microsite SHALL load the same Tourism-owned measurement layer. Portal editor and admin pages SHALL NOT be used as advertising conversion pages.

#### Scenario: Microsite view is measured
- **WHEN** a consenting visitor opens a published microsite
- **THEN** the measurement layer sends `PageView` and `ViewContent` with that listing slug as `content_ids`

#### Scenario: Admin is not a conversion page
- **WHEN** an admin opens `/admin/`
- **THEN** the page does not send catalog `ViewContent` or `Lead` events

### Requirement: Listing and destination identifiers
`ViewContent` on a microsite SHALL use the listing `slug`. `ViewContent` on a destination page SHALL use the stable destination ID from the destination catalog. Search events on stay directories SHALL include `city` `Epuyen`, `region` `Chubut`, and `country` `Argentina`.

#### Scenario: Stay search carries place fields
- **WHEN** a consenting visitor searches or filters `/alojamientos/`
- **THEN** a `Search` event is sent with `city` `Epuyen`, `region` `Chubut`, `country` `Argentina`, and result slugs in `content_ids`

### Requirement: Inquiry and contact conversions
A successful listing inquiry SHALL send `Lead`. A click on WhatsApp, phone, or email on a listing SHALL send `Contact`. Starting the inquiry form or clipping a coupon SHALL send `InitiateCheckout`. The site SHALL NOT send `Purchase` while bookings are not paid online.

#### Scenario: Inquiry sends Lead
- **WHEN** a consenting visitor submits a valid listing inquiry
- **THEN** a `Lead` event is sent with that listing slug

#### Scenario: WhatsApp click sends Contact
- **WHEN** a consenting visitor clicks the listing WhatsApp link
- **THEN** a `Contact` event is sent with that listing slug

### Requirement: Campaign parameters persist
When a public URL includes `utm_source`, `utm_medium`, or `utm_campaign`, the measurement layer SHALL keep those values for the visit and attach them to later `Lead` or `Contact` events from that visit.

#### Scenario: Instagram landing keeps campaign
- **WHEN** a consenting visitor opens a microsite with `utm_source=instagram` and later submits an inquiry
- **THEN** the `Lead` event includes that campaign source

### Requirement: Measurement stays off without configuration
If the public pixel ID is absent, the site SHALL render normally and SHALL NOT call Meta.

#### Scenario: Local preview without pixel ID
- **WHEN** the site runs without a configured pixel ID
- **THEN** pages load and no Meta network request is required for the page to work
