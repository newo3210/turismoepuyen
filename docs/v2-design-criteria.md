# Turismo Epuyen V2 design criteria

Closed on 2026-12-27. This is the unified public design contract for the V2 site.

## Keep

- Video hero: the arrival feeling of being in Epuyen.
- Parallax: scroll depth on the home arrival modules.
- Inquiry, WhatsApp, approximate price, coupon clip, code, and QR.
- Stable listing ids (`slug`) and destination ids for later catalog and pixel work.

## Catalog turn

After the arrival, the site behaves as a service catalog:

1. Large search, with the visual weight of a trip search bar.
2. Card grids, not horizontal modules of mixed sizes.
3. Air between text layers inside each card and listing sheet.
4. Card metadata before the click: photo, title, rubro or type, zone, useful facts, listing action.
5. Map preview kept visible with the grid.
6. Coupon and offer modules on the home, using the existing coupon rules.
7. Public provider label: "Registrá tu alojamiento", not "Portal Prestadores".
8. Catalog cards share one grid size. Mixed-size horizontal modules are not the catalog language.
9. Microsite suggestions are the exception: compact horizontal mini cards in a tabbed section, each with a match flag and cross-sell tracking attributes.

## Do not copy

- Online payment, traveler accounts, loyalty urgency.
- Opaque or unlimited recommendations.
- Removing the video or the parallax arrival.
