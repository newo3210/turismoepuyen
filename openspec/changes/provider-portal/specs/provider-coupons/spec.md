## ADDED Requirements

### Requirement: Coupon beside the price
A published coupon SHALL appear next to the approximate price on the listing. The visitor SHALL be able to clip the coupon with one click. Clipping alone SHALL NOT consume stock or require an email.

#### Scenario: Visitor clips a coupon
- **WHEN** a visitor clicks a visible coupon beside the price
- **THEN** the coupon is marked as clipped in the inquiry rail and stock stays unchanged

### Requirement: Provider coupon editor
A provider SHALL be able to create and edit coupons with title, conditions, expiry, and stock.

#### Scenario: Save coupon publishes it
- **WHEN** a provider saves a valid coupon with remaining stock and a future expiry
- **THEN** visitors can see and clip the coupon on the listing

### Requirement: One use per email on inquiry
A clipped coupon SHALL be used only when the visitor submits an inquiry that includes an email. The system SHALL allow only one successful use per email per coupon. A successful use SHALL issue a unique code and QR, decrement stock by 1, attach the coupon to that inquiry, and store the email as a lead.

#### Scenario: First inquiry with clipped coupon succeeds
- **WHEN** a visitor submits an inquiry with a valid unused email and a clipped coupon that has stock
- **THEN** the inquiry stores the coupon use, the visitor sees the unique code and QR, and stock decrements

#### Scenario: Same email cannot use the same coupon twice
- **WHEN** the same email submits another inquiry using the same coupon
- **THEN** the system rejects the coupon use and does not decrement stock again

#### Scenario: Empty stock blocks use
- **WHEN** stock is 0
- **THEN** the coupon cannot be clipped for use

#### Scenario: Inquiry without clipping a coupon
- **WHEN** a visitor submits an inquiry without a clipped coupon
- **THEN** the inquiry is stored and no coupon stock changes

### Requirement: Redeem
The owning provider and admin SHALL be able to mark a used code as redeemed. A redeemed code SHALL NOT be redeemable again.

#### Scenario: Provider redeems code
- **WHEN** the provider marks a used unused-for-redeem code as redeemed
- **THEN** the code status becomes redeemed

### Requirement: Code display without paid mailer
v1 SHALL show the code and QR on screen after a successful coupon use. Sending the code by email is out of scope until a mail provider is approved.

#### Scenario: Use works if outbound mail is unavailable
- **WHEN** a visitor successfully uses a clipped coupon on an inquiry
- **THEN** they still receive the code and QR on the confirmation screen
