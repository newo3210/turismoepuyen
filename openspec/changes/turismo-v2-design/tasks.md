## 0. Branch

- [x] 0.1 Use branch `cursor/turismo-v2-design-15fc` from latest `main` before code changes

## 1. Tests first

- [x] 1.1 Add failing tests for home search routing by rubro and query
- [x] 1.2 Add failing tests for home coupon selection: published, stock, expiry, cap
- [x] 1.3 Add failing tests for home card metadata and published listing href
- [x] 1.4 Review existing unit tests and update any assertion that depends on directory card layout copy. Evidence: no layout-copy assertions; restored `data-filter-amenities` on the stay amenity fieldset so the existing catalog test matches the rendered filters

## 2. V2 catalog implementation

- [x] 2.1 Add catalog contracts and `v2-catalog-service`
- [x] 2.2 Add the home search, coupon grid, and card grids under the video hero
- [x] 2.3 Inject "Registrá tu alojamiento" in the public header
- [x] 2.4 Restyle directory cards as a spaced grid and keep the map preview
- [x] 2.5 Keep video hero and parallax modules in place

## 3. Mandatory verification

- [x] 3.1 Run unit tests and write the unit-test report under this change. Evidence: `reports/2026-12-27-step-3.1-unit-test-and-db-verification.md` (77 passed)
- [x] 3.2 Exercise local catalog helpers or seed reads that feed the home grids. Evidence: `reports/2026-12-27-step-3.2-catalog-helpers.md`
- [x] 3.3 Manually verify in the browser: home video, search, coupons, card grids, register label, directory map and grid, listing open. Evidence: `reports/2026-12-27-browser-verification.md`
- [x] 3.4 Update `ARCHITECTURE_SDD.md` (English), `STUDENT_DECISION_LOG.md` (Spanish), and the README changelog

## 4. Documentation gate

- [x] 4.1 Confirm root architecture and decision-log files mention this V2 slice before any archive request

## 5. Pages rewrite hotfix

- [x] 5.1 Add a failing test that Pages rewrite leaves `.replace(/"/g, "&quot;")` intact
- [x] 5.2 Keep regex flags unchanged and stop the register link from doubling `/turismoepuyen`
- [x] 5.3 Copy listing overflow CSS into `mirror/assets/portal.css` so Pages fichas match the portal stylesheet
- [x] 5.4 Rebuild the Pages output, verify home catalog and search in the browser, and update the README changelog
