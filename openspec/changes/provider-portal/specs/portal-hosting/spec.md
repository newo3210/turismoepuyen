## ADDED Requirements

### Requirement: New public domain
The public site and portal SHALL be served from a new domain chosen by the municipality. The system SHALL NOT depend on `turismoepuyen.com.ar`.

#### Scenario: Production host is the new domain
- **WHEN** a visitor opens the production hostname
- **THEN** the site and microsites load over HTTPS on that hostname

### Requirement: Cloudflare Pages hosting
Production and preview SHALL be hosted on Cloudflare Pages. HTTPS SHALL use Cloudflare-managed certificates. Paid third-party SSL SHALL NOT be required.

#### Scenario: Preview deploy
- **WHEN** a preview build is published
- **THEN** reviewers can open the site on the Cloudflare preview URL with HTTPS

### Requirement: Same origin for site and portal
v1 SHALL serve the public site, microsites, and portal on the same production origin (paths such as `/portal/` and `/prestadores/<slug>/`).

#### Scenario: Portal path on production
- **WHEN** a provider opens `/portal/` on the production domain
- **THEN** they reach the sign-in screen

### Requirement: Free-tier first
The v1 runtime SHALL be designed to run on Cloudflare Pages free/low tier plus Supabase free tier for the current ~61 providers. Paid upgrades SHALL be optional later, not required to launch.

#### Scenario: Launch without paid SaaS
- **WHEN** the municipality has not approved a USD subscription
- **THEN** the portal can still be deployed on the free/low-cost configuration documented in design.md
