# Browser verification

- Date: 2026-12-25
- Change: provider-activity-rank
- Server: `python serve.py` at `http://127.0.0.1:8080/`
- Tool: Playwright Chromium, because the computer-use runner hit a monthly spend limit

## Results

- `/servicios/` initial order: Chofer Pablo, Clickar, Eputur Viajes y Turismo, Puerto Bonito, Puerto Bonito Aventura, Rossi Paola Andrea, Trekking Epuyen, Verdasco Antonela
- Search `Clickar` left only Clickar visible
- Portal note visible: "El orden en el directorio público sube si actualizás la ficha, ingresás al portal y recibís consultas o clics de WhatsApp, teléfono o email."
- After Clickar saved approximate price `Consulta ranking 100`, `/servicios/` started with Clickar, then Chofer Pablo
- Fresh session WhatsApp click on Verdasco Antonela stored `whatsapp:prv_service_verdasco-antonela` and moved Verdasco Antonela to the first card
- Public cards did not show `rankScore`
- `/alojamientos/` showed 30 cards, `/gastronomia/` 19, `/guias/` 4
- Stay filter Cabaña left 18 visible cards
- Guide titles became visible after scrolling the existing story animation

## Artifacts

- `C:/opt/cursor/artifacts/servicios-antes.png`
- `C:/opt/cursor/artifacts/servicios-despues.png`
- `C:/opt/cursor/artifacts/servicios-clic.png`
- `C:/opt/cursor/artifacts/portal-nota.png`
- `C:/opt/cursor/artifacts/guias-lista.png`
- `C:/opt/cursor/artifacts/ranking-servicios.webm`
