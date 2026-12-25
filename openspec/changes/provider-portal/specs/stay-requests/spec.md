## ADDED Requirements

### Requirement: Stay calendar only
Only providers with rubro stay SHALL manage an availability calendar. Gastronomy, services, and guides SHALL NOT have a calendar. All rubros MAY show an approximate price and SHALL offer an inquiry form.

#### Scenario: Non-stay editor hides calendar
- **WHEN** a gastronomy provider opens the editor
- **THEN** no availability calendar controls are shown

#### Scenario: Non-stay visitor can still inquire
- **WHEN** a visitor opens a guide listing
- **THEN** they can send an inquiry with name, email, and message

### Requirement: Stay inquiry with dates
A visitor SHALL be able to request stay dates that are marked available. The inquiry SHALL include name, email, check-in, check-out, and party size. A clipped coupon MAY be attached. The stay provider SHALL confirm or decline the inquiry. The system SHALL NOT take payments or deposits.

#### Scenario: Visitor requests available dates
- **WHEN** a visitor submits a stay inquiry for available dates
- **THEN** the inquiry is stored as pending and the stay provider can see it

#### Scenario: Provider confirms inquiry
- **WHEN** the stay provider confirms a pending inquiry
- **THEN** the inquiry status becomes confirmed and those dates are no longer offered as available

#### Scenario: Provider declines inquiry
- **WHEN** the stay provider declines a pending inquiry
- **THEN** the inquiry status becomes declined and the dates remain available

### Requirement: Unavailable dates cannot be requested
The system SHALL reject a stay inquiry that overlaps dates the provider marked unavailable or already confirmed.

#### Scenario: Overlap rejected
- **WHEN** a visitor requests dates that include an unavailable night
- **THEN** the system rejects the inquiry and does not create a pending record

### Requirement: Approximate price on the stay rail
The stay listing rail SHALL show the approximate price beside clippable coupons and the inquiry form. The price SHALL NOT be charged online.

#### Scenario: Rail shows price and inquiry
- **WHEN** a visitor opens a stay listing with a saved approximate price
- **THEN** the rail shows that price, available coupons, calendar, and inquiry action
