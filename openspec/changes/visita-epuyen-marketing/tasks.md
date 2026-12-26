## 0. Branch

- [ ] 0.1 Create and switch to `feature/visita-epuyen-marketing` before implementation. Cloud agent branch `cursor/visita-epuyen-marketing-ad0a` already holds this plan.

## 1. Contracts and failing tests

- [ ] 1.1 Add Zod schemas for consent, measurement events, catalog items, destinations, and cross-offer results. TDD first.
- [ ] 1.2 Add failing tests for consent gating, PII omission, slug/destination IDs, unpublished omission, same-zone ranking, and activity URL mapping.
- [ ] 1.3 Add public config example without secrets. Measurement stays off when `pixelId` is empty.

## 2. Privacy and measurement

- [ ] 2.1 Privacy page and consent notice on public pages. Refusal persists and blocks Meta calls.
- [ ] 2.2 Shared measurement module for `mirror/` and listing pages: `PageView`, `Search`, `ViewContent`, `InitiateCheckout`, `Lead`, `Contact`, `CrossOfferClick`.
- [ ] 2.3 Persist UTM values for the visit and attach them to `Lead` and `Contact`.
- [ ] 2.4 Keep `/portal/` and `/admin/` out of catalog conversion events.

## 3. Catalog feeds and activity URLs

- [ ] 3.1 Destination catalog data for Epuyén and current attractions, with stable IDs and URLs.
- [ ] 3.2 Public pages for Pesca, Molino Harinero, and Piedra Pintada; link `/actividades/` cards to stable URLs.
- [ ] 3.3 Generate stay, destination, and complementary-offer feeds from published inventory. Omit unpublished slugs.

## 4. Visita Epuyén and cross-offer

- [ ] 4.1 Public `/visita-epuyen/` hub with stay, food, and things-to-do blocks, linked from home or main nav.
- [ ] 4.2 At least two itineraries that each include lodging, food, and things to do, with no payment UI.
- [ ] 4.3 Cross-offer block on published microsites, hub, and destination pages. Max three items per group. Exclude self and unpublished listings.
- [ ] 4.4 Optional Tourism pin list for seasonal recommendations.

## 5. Review and verification

- [ ] 5.1 Review and update existing unit tests touched by listing render, directories, and seed data.
- [ ] 5.2 Run unit tests and verify local data state (published counts, feed IDs, unpublished omission). Write the verification report in this change folder.
- [ ] 5.3 Manual endpoint/file checks: generated feed files, privacy page, hub, and new activity URLs via local `serve.py`.
- [ ] 5.4 Browser E2E: consent refuse/accept, microsite recommendations, hub itinerary, inquiry `Lead` path with measurement disabled or test pixel stub.
- [ ] 5.5 Update `ARCHITECTURE_SDD.md`, `STUDENT_DECISION_LOG.md`, `README.md`, and the two human docs if URLs or event names change.

## 6. Conversions API follow-up

- [ ] 6.1 Keep the server-event contract ready. Implement sending only when a production backend and CAPI token exist. Do not store the token in git.
