## 0. Branch

- [x] 0.1 Use branch `cursor/provider-activity-rank-efed` from latest `main` before code changes

## 1. Tests first

- [x] 1.1 Add failing tests for content and login timestamps, including unchanged save, sign-in-only, and admin sign-in
- [x] 1.2 Add failing tests for the score order: fresh content, recent login, counted inquiries and contact clicks, 90-day cutoff, same-day dedupe, ignored directions clicks, and title tie-break
- [x] 1.3 Add failing tests that directory search returns the ranked order and that the public index exposes `rankScore` without login or contact counters
- [x] 1.4 Review existing unit tests and update any assertion that depends on previous directory or search order

## 2. Ranking implementation

- [x] 2.1 Add contract fields and ranking input schema
- [x] 2.2 Stamp `lastConnectedAt` and `contentUpdatedAt` from the owning provider actions named in `design.md`
- [x] 2.3 Implement `ranking-service` and use it from search and the listings index
- [x] 2.4 Record WhatsApp, phone, and email clicks from directory cards and public listings
- [x] 2.5 Reorder public directory and guide cards from `rankScore`, and recompute rank in the local demo overlay
- [x] 2.6 Show the Spanish ranking note in the provider portal
- [x] 2.7 Add the SQL migration draft for the new timestamps and contact clicks
- [x] 2.8 Update seed data so existing snapshots load with null timestamps and an empty click list

## 3. Mandatory verification

- [x] 3.1 Run unit tests and verify local store state; write the unit-test report under this change
- [x] 3.2 Exercise the local demo endpoints or service calls that return directory order, and record the evidence; there is no separate HTTP API in the local demo
- [x] 3.3 Manually verify in the browser: directory order before and after a provider content save and after a WhatsApp click, filters still hide non-matches, public cards show no score, portal note visible, guides included
- [x] 3.4 Update `ARCHITECTURE_SDD.md` (English), `STUDENT_DECISION_LOG.md` (Spanish), and the README changelog

## 4. Documentation gate

- [x] 4.1 Confirm root architecture and decision-log files mention this ranking change before any archive request

## 5. Adversarial review fixes

- [x] 5.1 Match `/guias/` cards to guide rows, not to a same-titled service
- [x] 5.2 Record WhatsApp, phone, and email clicks from the directory detail sheet
- [x] 5.3 Stamp `contentUpdatedAt` when a stay confirm blocks nights
- [x] 5.4 Add tests for those three paths and re-check them in the browser
