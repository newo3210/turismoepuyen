## ADDED Requirements

### Requirement: Privacy page
The public site SHALL publish a Spanish privacy page that explains visit measurement, Meta sharing, inquiry data, and how a visitor can refuse measurement.

#### Scenario: Visitor opens privacy page
- **WHEN** a visitor opens the privacy URL linked from the consent notice
- **THEN** the page explains measurement, Meta sharing, and refusal in Spanish

### Requirement: Consent before Meta tags
The site SHALL NOT load the Meta pixel or send Meta events until the visitor accepts measurement. A refusal SHALL keep the site usable and SHALL persist for later visits on the same browser.

#### Scenario: First visit shows notice
- **WHEN** a visitor opens any public page without a stored consent choice
- **THEN** the site shows a consent notice and does not send Meta events

#### Scenario: Refusal blocks events
- **WHEN** a visitor refuses measurement and then opens a microsite
- **THEN** no Meta event is sent

#### Scenario: Acceptance enables events
- **WHEN** a visitor accepts measurement and then opens a microsite
- **THEN** the shared measurement layer may send events

### Requirement: No raw inquiry text to Meta
Measurement payloads SHALL NOT include the visitor name, email, phone, or free-text inquiry message.

#### Scenario: Lead event omits personal fields
- **WHEN** a visitor submits a listing inquiry after accepting measurement
- **THEN** the Meta `Lead` payload contains listing identifiers and travel fields only, and omits name, email, and message
