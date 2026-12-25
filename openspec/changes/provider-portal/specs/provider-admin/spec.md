## ADDED Requirements

### Requirement: Admin console
The system SHALL provide an admin console to list providers, create accounts, disable accounts, reset passwords, unpublish microsites, and export captured tourist emails.

#### Scenario: Admin lists providers
- **WHEN** an authenticated admin opens the console
- **THEN** the system shows every provider with rubro, account status, and microsite publish status

### Requirement: Unpublish without deleting
Admin SHALL be able to unpublish a microsite while keeping its content for later republish.

#### Scenario: Unpublished microsite is hidden
- **WHEN** admin unpublishes a live microsite
- **THEN** public visitors cannot view it and the provider still sees the saved content in the editor

### Requirement: Tourist email export
Admin SHALL be able to export captured tourist emails (coupon claims and stay requests) as a downloadable file.

#### Scenario: Admin exports leads
- **WHEN** admin requests an export
- **THEN** the file includes email, provider, source (coupon or stay request), and timestamp

### Requirement: Shared lead visibility
Captured tourist emails SHALL be visible to the owning provider and to admin.

#### Scenario: Provider sees own leads only
- **WHEN** a provider opens their leads
- **THEN** they see emails captured on their microsite and do not see other providers' emails
