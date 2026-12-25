# Adversarial review — provider-activity-rank

**Scope:** OpenSpec change `openspec/changes/provider-activity-rank/`  
**Branch:** `cursor/provider-activity-rank-efed`  
**Reviewer:** independent session (did not implement this change)  
**Date:** 2026-12-25  
**Demo:** `http://127.0.0.1:8080/` (`python serve.py`)  
**Sources:** `proposal.md`, `design.md`, `tasks.md`, `specs/directory-activity-rank/spec.md`, implementation under `portal/src/**`, `mirror/assets/directory-rank.js`, `mirror/assets/directorio.js`, `mirror/assets/guias-portal.js`, public `listings-index.json` and `/portal-data/seed.json`, live browser + service checks.

This review tried to refute the implementer's happy-path claims. The implementer's unit tests and verification reports were **not** treated as sole evidence.

## Spec and task alignment

The change must record provider sign-in and meaningful microsite edits, rank the four public directories by a fixed activity score after existing filters, count inquiries and WhatsApp/phone/email clicks with 90-day and same-day dedupe, hide ranking inputs on public cards, show a Spanish portal note, and leave taxonomy photo flags out.

What the service layer mostly does:

- `AuthService.signIn` / `openSession` stamp `lastConnectedAt` for providers only.
- Listing, photo, sector, avatar, coupon, and `setUnavailable` stamp `contentUpdatedAt` on a real diff.
- `ranking-service` implements the designed 50/25/15/10 formula, 90-day window, and same-day dedupe.
- `SearchService.searchDirectory` filters first, then ranks.
- Public index items expose `rankScore` and do not include login times, content times, visitor keys, or click logs.

What the public pages still get wrong:

- `/guias/` matches cards by title against the full listings index. Every current guide title also exists as a **service**. Guide order therefore follows the service score, not the guide score.
- Directory contact recording only looks at `.directorio__card`. The directory detail sheet (`[data-sheet]`) repeats WhatsApp/email actions and those clicks are dropped.
- Confirming a stay inquiry writes blocked nights and does not stamp `contentUpdatedAt`.

Independent checks (not the implementer's reports):

| Check | Result |
|---|---|
| `npx vitest run tests/activity-rank.test.ts` | 12 ranking/search tests passed in this session |
| Full `npx vitest run` | 62 passed, 1 failed: `reaudit-fixes` disable login expected 403, got 401. `clickar@local` sidecar password is no longer the seed password (`mustChangePassword: false`). Environment leftover, not treated as a ranking defect. |
| Content-only score on seed services | Clickar `contentUpdatedAt=now` ranked first at 55; others stayed at 5 |
| Login-only | More recent `lastConnectedAt` ranked first |
| Contact-only | One WhatsApp click ranked Verdasco first |
| Sign-in vs content | Provider sign-in set `lastConnectedAt` and left `contentUpdatedAt` null |
| Unchanged save | Demo Amaike save with stored fields left `contentUpdatedAt` null |
| Price save | Cabure `contentUpdatedAt` became the save time |
| Old inquiry + same-day email | Counted contacts = 1 |
| Directions channel | `recordClick({ channel: "directions" })` rejected; click list stayed empty |
| Public index | Every item has numeric `rankScore`; payload has no `lastConnectedAt`, `contentUpdatedAt`, `visitorKey`, or `contactClicks` |
| Live `/servicios/` | Initial order Chofer Pablo … Verdasco Antonela; cards did not show a score |
| Directions click on a live card | No click stored; order unchanged |
| Two same-day WhatsApp card clicks | Stored once as `whatsapp:prv_service_verdasco-antonela`; Verdasco moved to first |
| Detail-sheet WhatsApp | Sheet opened; **no click stored** |
| Listing WhatsApp / phone / email | Each channel stored; directory then ranked that provider first |
| Listing inquiry | Inquiry stored for Chofer Pablo |
| Cabaña filter | 18 visible cards, all cabin ids; Casa de Tato and other non-cabins hidden |
| Sign-in only (Chofer Pablo) | `lastConnectedAt` set, `contentUpdatedAt` still null |
| Service save for Verdasco Antonela | Service `contentUpdatedAt` set; `/servicios/` moved that service first; **`/guias/` also moved the guide card titled Verdasco Antonela first** |
| Guide save for `guia-verdasco-antonela` | Guide `contentUpdatedAt` set; **`/guias/` order stayed unchanged** |
| Portal note | Spanish ranking note visible in the editor |
| Taxonomy flags | Sample stay cards showed existing category/contact fields only |

Underspecified or weakly tested areas: guide identity (title vs slug/legacy id), sheet vs card contact surfaces, stay-confirm as availability, and the title/slug tie-break on the public pages. The implementer's guide check only counted four cards.

## Scenario matrix

| Spec scenario | Independent result |
|---|---|
| Provider save refreshes content time | Holds in listing save |
| Sign-in is not a content update | Holds |
| Unchanged save does not refresh content time | Holds on demo listing save |
| Recent update outranks a stale listing | Holds in `rankRubro` and on `/servicios/` |
| Recent connection outranks an older connection | Holds in `rankRubro` |
| More recent contacts rank higher | Holds for card WhatsApp, listing channels, and inquiries in the scorer |
| Equal activity falls back to title | Holds in `rankRubro` for current unique titles |
| Old inquiry does not count | Holds |
| Same-day repeat email counts once | Holds |
| WhatsApp click counts as a contact | Holds on directory **cards** and public listings; **fails on the directory sheet** |
| Same-day repeat click counts once | Holds on directory cards |
| Directions click does not count | Holds |
| Filter then rank | Holds for Cabaña: non-matches hidden, remaining cards stay ranked |
| Visitor does not see the score | Holds on live directory cards |
| Provider reads the ranking note | Holds |
| Cards have no new taxonomy flag | Holds on sampled stay cards |
| Same order on `/guias/` | **Fails.** Guide cards follow the same-titled **service** score |

## Findings

| Severity | Area | Finding | Evidence | Suggested fix (code / spec / tests) |
|---|---|---|---|---|
| Blocker | Guides directory order | `/guias/` ranks cards by the first listings-index row with the same title. All four guide titles also exist as services, and those service rows appear first in the index. A service content save reorders the guides page; a guide content save does not. Spec requires each public directory, including guides, to order visible cards by that directory's activity score. | `directory-rank.ts` `reorderGuides` uses `items.find((item) => item.title === leftTitle)` with no `rubro === "guide"` guard. Independent index lookup: `"Verdasco Antonela"` → `{ rubro: "service", slug: "verdasco-antonela" }`. Live: after service Verdasco saved a price, `/guias/` became `Verdasco Antonela, Puerto Bonito Aventura, Rossi Paola Andrea, Trekking Epuyen`. After the guide account saved a price, guide `contentUpdatedAt` was set and `/guias/` stayed `Puerto Bonito Aventura, Rossi Paola Andrea, Trekking Epuyen, Verdasco Antonela`. | code: match guide cards by guide slug or legacy id. tests: save a guide and assert `/guias/` order; save the same-titled service and assert `/guias/` does not move. |
| Major | Directory contact counting | WhatsApp/email clicks on the directory detail sheet are not recorded. Spec: a counted contact is a WhatsApp, phone, or email click on a directory card **or** public listing. The sheet is the directory booking panel opened from a card or hash, and it reuses the same contact buttons. | `directory-rank.ts` click handler returns unless `link.closest(".directorio__card")` matches. Live: hash `#eputur-viajes-y-turismo` opened the sheet (`sheetOpen: 1`, one sheet WhatsApp link); after the click, `contactClicks` stayed `[]`. Card WhatsApp on the same page did record. | code: resolve the provider from the sheet/card directory root, not only `.directorio__card`. tests: click sheet WhatsApp and assert one counted contact. |
| Major | Activity timestamps | Confirming a stay inquiry blocks nights on the listing and does not refresh `contentUpdatedAt`. Spec lists stay availability as a meaningful microsite change. `setUnavailable` stamps; `decide(..., "confirmed")` writes the same availability rows and does not. | `stay-service.ts` `decide` pushes `unavailableDates` and saves with no `stampContentUpdated`. Independent service check: Amaike confirm blocked `2027-03-10` and `2027-03-11`; `contentUpdatedAt` remained `null`. | code: stamp when confirm actually adds blocked nights. spec: if confirm must not count, say so explicitly. tests: confirm a stay and assert `contentUpdatedAt`. |
| Minor | Public page tie-break | Spec fallback is title ascending, then slug ascending. Public reorder uses title only. Current directory titles are unique inside each rubro, so live order did not diverge. | `directory-rank.ts` directory and guide sorts end at `localeCompare` on title. `rankRubro` does apply slug. | code |
| Minor | Design contract | Design requires `rankingInputSchema` for the pure scorer inputs. `portal/src/contracts/ranking.ts` only defines `contactClickSchema`. | File read; repo search found no `rankingInputSchema`. | code / spec |
| Minor | Ranking tests | The "freshly updated provider" unit test signs Cabure in and then saves, so login freshness alone would also put Cabure first. The title-tie test only checks demo stays whose seed scores are equal. Guides identity is untested. | `portal/tests/activity-rank.test.ts` | tests |
| Minor | Public seed fields | Design says the public index must not add `lastConnectedAt`. The world-readable `/portal-data/seed.json` includes `lastConnectedAt` and `contentUpdatedAt` (currently null). Cards still hide the score. | Live `GET /portal-data/seed.json` contains `"lastConnectedAt": null`. | spec / documentation, or strip ranking timestamps from the public seed if they must stay private after providers sign in on a later static export. |
| Minor | Verification leftovers | Full suite is not green on this machine because the Clickar sidecar password was changed during earlier demo login. Ranking tests themselves passed. | `clickar@local` credentials: `mustChangePassword: false`. Full vitest: 62/63. | tests / demo reset; not a ranking logic change. |

## Verdict

**FAIL**

Archiving is **not** advisable. The guides directory does not rank by guide activity, directory-sheet contacts are dropped, and stay confirmation changes public availability without the content timestamp the spec requires.

## Recommended next steps (before archive)

1. Fix guide card identity so `/guias/` uses the guide provider score, then re-check a guide save and a same-titled service save.
2. Record WhatsApp, phone, and email clicks from the directory sheet as well as the card.
3. Stamp `contentUpdatedAt` when a provider confirm blocks stay nights, or amend the spec if confirm is intentionally excluded.
4. Add tests for those three paths; do not treat the current guide card count as ranking proof.
5. Re-run this adversarial review after the fixes. Writer and reviewer must stay different sessions.
