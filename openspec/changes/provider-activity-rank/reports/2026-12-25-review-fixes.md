# Review fixes verification

- Date: 2026-12-25
- Change: provider-activity-rank
- Server: `python serve.py` at `http://127.0.0.1:8080/`
- Tool: Playwright Chromium. The computer-use runner could not start because model usage was exhausted.

## Automated

- `npx vitest run` after resetting the demo credential sidecar: 70 passed.
- New coverage: guide identity versus a same-titled service, sheet contact resolution, stay confirm stamps `contentUpdatedAt`, decline does not, and `rankingInputSchema`.

## Browser

Fresh localStorage:

- `/guias/` order: Puerto Bonito Aventura, Rossi Paola Andrea, Trekking Epuyen, Verdasco Antonela.
- Saving the service Verdasco Antonela price moved that service to the first `/servicios/` card. `/guias/` stayed in the previous order.
- Saving the guide `guia-verdasco-antonela` price moved the guide card Verdasco Antonela to first on `/guias/`.
- Opening `/servicios/#eputur-viajes-y-turismo` opened the detail sheet with `data-id=eputur-viajes-y-turismo`.
- The sheet WhatsApp click stored `whatsapp:prv_service_eputur-viajes-y-turismo`.

## Artifacts

- `C:/opt/cursor/artifacts/guias-despues-servicio.png`
- `C:/opt/cursor/artifacts/guias-despues-guia.png`
- `C:/opt/cursor/artifacts/servicios-despues-servicio.png`
- `C:/opt/cursor/artifacts/servicios-panel.png`
- `C:/opt/cursor/artifacts/rank-fix-browser.log`
