## ADDED Requirements

### Requirement: Admin-provisioned accounts
The system SHALL allow only an admin to create provider accounts. The system SHALL NOT offer public self-registration.

#### Scenario: Admin creates a provider
- **WHEN** an authenticated admin creates a provider with email, display name, and rubro
- **THEN** the provider account exists and can sign in with the credentials handed over by Tourism

#### Scenario: Visitor cannot self-register
- **WHEN** an unauthenticated visitor opens the portal login
- **THEN** the UI shows sign-in only and no registration form

### Requirement: Roles
The system SHALL support exactly two portal roles: `admin` and `provider`.

#### Scenario: Provider cannot open admin screens
- **WHEN** a signed-in provider requests an admin route
- **THEN** the system denies access

### Requirement: Provider owns only their microsite
A provider SHALL edit only the microsite linked to their account.

#### Scenario: Cross-provider edit is rejected
- **WHEN** provider A submits an update for provider B's microsite
- **THEN** the system rejects the write

### Requirement: Password lifecycle
Admin SHALL be able to reset a provider password. A newly created provider SHALL change the temporary password on first successful login.

#### Scenario: First login forces password change
- **WHEN** a provider signs in with a temporary password
- **THEN** the system requires a new password before the editor is usable

#### Scenario: Admin resets password
- **WHEN** an admin resets a provider password
- **THEN** the previous password stops working and the provider must use the new temporary password

### Requirement: Disable account
Admin SHALL be able to disable a provider account. A disabled account SHALL NOT sign in, and its microsite SHALL NOT be publicly reachable.

#### Scenario: Disabled provider is locked out
- **WHEN** admin disables a provider
- **THEN** that provider cannot sign in and visitors receive a not-found or unavailable response for the microsite
