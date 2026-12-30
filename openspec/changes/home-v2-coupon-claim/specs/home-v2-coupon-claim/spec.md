## ADDED Requirements

### Requirement: Home coupon tears before opening the microsite
A click on a home coupon banner SHALL play a short tear animation and then open the listing microsite with that coupon id.

#### Scenario: Visitor clicks a home coupon
- **WHEN** the visitor clicks a coupon banner
- **THEN** the banner tears
- **AND** the microsite opens with that coupon id in the query

### Requirement: Microsite shows the loaded coupon below the photographs
The listing microsite SHALL show the loaded coupon below the hero photographs. The strip SHALL be narrower than the home coupon and SHALL show the title, the listing rubro label, the tag CUPON APLICADO, and the listing photo. The clip button SHALL NOT remain.

#### Scenario: Visitor arrives from a home coupon
- **WHEN** the microsite opens with a coupon id that belongs to the listing
- **THEN** the coupon strip appears below the photographs
- **AND** the strip shows CUPON APLICADO
- **AND** the coupon stock is unchanged

### Requirement: Coupon is claimed only when the inquiry is sent
Loading a coupon SHALL NOT consume stock. Sending the inquiry with that loaded coupon SHALL claim it under the existing unique-email rule.

#### Scenario: Visitor sends the inquiry
- **WHEN** a loaded coupon is present and the visitor sends the inquiry
- **THEN** the coupon is claimed
- **AND** the stock decreases once
