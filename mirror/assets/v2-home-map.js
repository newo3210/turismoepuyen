// Home map preview - pins stay, food, and service providers after the video hero.
(function () {
  if (!document.body.classList.contains("home")) return;
  const mount = document.querySelector("[data-v2-home-map]");
  if (!mount || !window.L) return;

  const catalogApi = window.TURISMO_V2_CATALOG;
  const withBase = catalogApi && catalogApi.withBase ? catalogApi.withBase : function (path) { return path; };

  const SOURCES = [
    { path: "/data/alojamientos.json", rubro: "Dónde dormir", directory: "/alojamientos/" },
    { path: "/data/gastronomia.json", rubro: "Dónde comer", directory: "/gastronomia/" },
    { path: "/data/servicios.json", rubro: "Servicios", directory: "/servicios/" },
  ];

  Promise.all(SOURCES.map(readSource))
    .then((groups) => {
      renderMap(mount, groups.flat());
    })
    .catch(() => {
      mount.innerHTML = '<p class="v2-empty">No se pudo cargar el mapa. Probá de nuevo más tarde.</p>';
    });

  // Source reader - loads one directory JSON and tags each item with its rubro.
  function readSource(source) {
    return fetch(withBase(source.path))
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then((payload) =>
        (payload.items || [])
          .filter((item) => Number.isFinite(item.lat) && Number.isFinite(item.lng))
          .map((item) => Object.assign({}, item, { rubroLabel: source.rubro, directory: source.directory })),
      );
  }

  // Map renderer - Leaflet preview with one pin per geolocated provider.
  function renderMap(root, items) {
    root.innerHTML = "";
    const map = L.map(root, { scrollWheelZoom: false }).setView([-42.23, -71.37], 12);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 18,
    }).addTo(map);

    const bounds = [];
    items.forEach((item) => {
      const marker = L.marker([item.lat, item.lng]).addTo(map);
      const href = withBase(item.directory);
      marker.bindPopup(
        "<strong>" +
          escapeHtml(item.name) +
          "</strong><br>" +
          escapeHtml(item.rubroLabel) +
          (item.zone ? "<br>" + escapeHtml(item.zone) : "") +
          '<br><a href="' +
          escapeHtml(href) +
          '">Ver directorio</a>',
      );
      bounds.push([item.lat, item.lng]);
    });
    if (bounds.length) map.fitBounds(bounds, { padding: [24, 24], maxZoom: 13 });
    setTimeout(() => map.invalidateSize(), 200);
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
})();
