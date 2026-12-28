# Browser verification

- Date: 2026-12-27
- Change: turismo-v2-design
- Server: `python serve.py` at `http://127.0.0.1:8080/`
- Viewport: 1440x900, Edge via Playwright

## Results

- Home still opens on the video hero and parallax arrival
- Large search "Armá tu visita" sits under the hero
- Header shows "Registrá tu alojamiento" as a green button and opens `/portal/`
- After the map, home shows 6 coupon cards and stay/food/guide card grids
- Stay search `lago` opens `/alojamientos/?q=lago`, fills the directory search, and filters to 13 stays
- Stay and food directories show a map preview plus a card grid
- Published cards open `/prestadores/<slug>/`
- Food cards use "Ver ficha"
- Listing pages no longer scroll sideways

## Follow-up fixes during verification

- Register link moved beside the menu so the header stays one row
- Directory count spans the full grid
- Home card photos share one 16/10 crop
- Food map overflow clipped
- Listing rail and banner images stay inside the card

## Artifacts

- `/opt/cursor/artifacts/turismo-epuyen-v2-walkthrough.mp4`
- `/opt/cursor/artifacts/turismo-epuyen-final-recheck.mp4`
- `/opt/cursor/artifacts/v2-home-header.png`
- `/opt/cursor/artifacts/v2-home-search.png`
- `/opt/cursor/artifacts/v2-home-stay-grid.png`
- `/opt/cursor/artifacts/v2-gastro-map.png`
- `/opt/cursor/artifacts/v2-gastro-grid.png`
- `/opt/cursor/artifacts/v2-listing-rail.png`
