## ADDED Requirements

### Requirement: Record provider activity
The system SHALL record `lastConnectedAt` when a provider signs in successfully, and `contentUpdatedAt` when that provider makes a meaningful change to their own microsite. A meaningful change SHALL include a real edit to listing fields, photos, banner text, sectors, avatar, coupons, or stay availability. Confirming a stay inquiry that blocks new nights SHALL count as a stay-availability change. A sign-in, a password change, an admin action, or a save that changes nothing SHALL NOT refresh `contentUpdatedAt`.

#### Scenario: Provider save refreshes content time
- **WHEN** a signed-in provider changes the approximate price and saves the listing
- **THEN** that listing `contentUpdatedAt` becomes the save time

#### Scenario: Sign-in is not a content update
- **WHEN** a provider signs in and does not change the microsite
- **THEN** `lastConnectedAt` is updated and `contentUpdatedAt` stays unchanged

#### Scenario: Unchanged save does not refresh content time
- **WHEN** a provider saves the listing with the same public content already stored
- **THEN** `contentUpdatedAt` stays unchanged

#### Scenario: Stay confirm refreshes content time
- **WHEN** a stay provider confirms an inquiry and that confirmation blocks nights that were still free
- **THEN** that listing `contentUpdatedAt` becomes the confirmation time

### Requirement: Activity ranking replaces name order
Each public directory SHALL order its visible cards by activity score, highest first. The score SHALL weigh, in this priority, recent microsite content updates, recent provider connections, and contacts from the last 90 days. Listing completeness MAY only break or soften ties after those activity signals. When scores are equal, the directory SHALL fall back to title ascending, then slug ascending.

#### Scenario: Recent update outranks a stale listing
- **WHEN** two published providers in the same directory differ only because one updated microsite content today and the other has no content update
- **THEN** the recently updated provider appears first

#### Scenario: Recent connection outranks an older connection
- **WHEN** two providers have the same content freshness and contact count, and one signed in more recently
- **THEN** the more recently connected provider appears first

#### Scenario: More recent contacts rank higher
- **WHEN** two providers have the same content freshness and connection freshness, and one received more counted inquiries in the last 90 days
- **THEN** the more contacted provider appears first

#### Scenario: Equal activity falls back to title
- **WHEN** two visible providers have the same activity score
- **THEN** the provider whose title sorts first alphabetically appears first

#### Scenario: Guides use the guide score
- **WHEN** a guide and a service share the same public title, and only the service microsite was updated
- **THEN** `/guias/` keeps the guide order and does not move that guide card because of the service update

### Requirement: Contact counting
A counted contact SHALL be an inquiry submitted for that provider, or a visitor click on that provider's WhatsApp, phone, or email link on a directory card, the directory detail sheet, or a public listing. Contacts older than 90 days SHALL NOT count. Multiple inquiries from the same email to the same provider on the same UTC day SHALL count as one contact. Multiple clicks from the same visitor on the same channel for the same provider on the same UTC day SHALL count as one contact. Map and directions clicks SHALL NOT count.

#### Scenario: Old inquiry does not count
- **WHEN** a provider's only inquiry is older than 90 days
- **THEN** that inquiry does not increase the provider's contact signal

#### Scenario: Same-day repeat email counts once
- **WHEN** the same email sends two inquiries to the same provider on the same UTC day
- **THEN** the ranking counts one contact for that day

#### Scenario: WhatsApp click counts as a contact
- **WHEN** a visitor clicks a provider WhatsApp link on a directory card, the directory detail sheet, or the public listing
- **THEN** that click increases the provider's contact signal for ranking

#### Scenario: Same-day repeat click counts once
- **WHEN** the same visitor clicks the same provider WhatsApp link twice on the same UTC day
- **THEN** the ranking counts one contact for that channel and day

#### Scenario: Directions click does not count
- **WHEN** a visitor clicks only the directions link on a directory card
- **THEN** that click does not increase the provider's contact signal

### Requirement: Filters stay in front of ranking
Search and existing directory filters SHALL keep hiding non-matching cards. Ranking SHALL only order the cards that remain visible.

#### Scenario: Filter then rank
- **WHEN** a visitor filters stays by Cabaña
- **THEN** only matching stays remain visible and those stays are ordered by activity score

### Requirement: Public cards hide ranking inputs
Public directory cards SHALL NOT display the activity score, last connection time, or inquiry counts.

#### Scenario: Visitor does not see the score
- **WHEN** a visitor opens a ranked directory
- **THEN** the cards show the existing public fields and do not show a numeric activity score

### Requirement: Provider sees why order can change
The provider portal SHALL show a Spanish note that updating the microsite, signing in, and receiving inquiries can change the listing's place in the public directory.

#### Scenario: Provider reads the ranking note
- **WHEN** a provider opens the portal editor
- **THEN** the note about directory order is visible

### Requirement: Taxonomy flags stay out of this change
This change SHALL NOT add taxonomy priority flags over listing photos.

#### Scenario: Cards have no new taxonomy flag
- **WHEN** a visitor opens a directory after this change
- **THEN** no new taxonomy flag is drawn over the provider photo
