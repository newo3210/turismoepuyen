// V2 home catalog - search, provider grids, and coupons after the map.
(function () {
  if (!document.body.classList.contains("home")) return;
  const catalogApi = window.TURISMO_V2_CATALOG;
  if (!catalogApi) return;

  const searchMount = document.querySelector("[data-v2-search]");
  const catalogMount = document.querySelector("[data-v2-catalog]");
  if (!searchMount || !catalogMount) return;

  bindSearch(searchMount);
  Promise.all([readJson("/data/listings-index.json"), readSeed()])
    .then(([index, seed]) => {
      renderCatalog(catalogMount, index.items || [], seed);
    })
    .catch(() => {
      const inner = catalogMount.querySelector(".v2-catalog__inner") || catalogMount;
      inner.innerHTML = '<p class="v2-empty">No se pudo cargar el catálogo. Probá de nuevo más tarde.</p>';
    });

  // Search submit - send the visitor to the matching directory with an optional query.
  function bindSearch(root) {
    const form = root.querySelector("[data-v2-search-form]");
    form?.addEventListener("submit", (event) => {
      event.preventDefault();
      const rubro = root.querySelector("[data-v2-rubro]")?.value || "stay";
      const query = root.querySelector("[data-v2-query]")?.value || "";
      location.href = catalogApi.homeSearchHref({ rubro: rubro, query: query });
    });
  }

  // Catalog renderer - provider grids first, then the coupon grid.
  function renderCatalog(root, items, seed) {
    const today = new Date().toISOString().slice(0, 10);
    const coupons = catalogApi.selectHomeCoupons(
      seed.coupons || [],
      seed.listings || [],
      seed.providers || [],
      today,
      6,
    );
    const inner = root.querySelector(".v2-catalog__inner") || root;
    inner.innerHTML =
      cardBlock("Dónde dormir", "Cabañas y alojamientos publicados, con zona, capacidad y ficha.", catalogApi.selectHomeCards(items, "stay", 6)) +
      cardBlock("Dónde comer", "Gastronomía publicada, lista para abrir la ficha.", catalogApi.selectHomeCards(items, "food", 6)) +
      cardBlock("Qué hacer", "Guías y experiencias publicadas.", catalogApi.selectHomeCards(items, "guide", 6)) +
      cardBlock("Servicios", "Servicios publicados para completar la visita.", catalogApi.selectHomeCards(items, "service", 6)) +
      couponBlock(coupons);
  }

  // Coupon grid - active published offers that still open the listing sheet.
  function couponBlock(coupons) {
    const cards = coupons
      .map((coupon) => {
        return (
          '<a class="v2-card" href="' +
          escapeHtml(coupon.listingHref) +
          '">' +
          '<div class="v2-card__body">' +
          '<p class="v2-card__kicker">Cupón</p>' +
          '<h3 class="v2-card__title">' +
          escapeHtml(coupon.title) +
          "</h3>" +
          '<p class="v2-card__meta">' +
          escapeHtml(coupon.conditions || "Beneficio vigente en la ficha.") +
          "</p>" +
          '<p class="v2-card__meta">Vence ' +
          escapeHtml(coupon.expiresAt) +
          " · Stock " +
          escapeHtml(String(coupon.stock)) +
          "</p>" +
          '<span class="v2-card__action">Ver ficha y recortar</span>' +
          "</div></a>"
        );
      })
      .join("");
    return (
      '<section class="v2-catalog__block" aria-labelledby="v2-cupones">' +
      '<h2 class="v2-catalog__heading" id="v2-cupones">Ofertas y cupones</h2>' +
      '<p class="v2-catalog__lead">Beneficios vigentes de prestadores publicados. El recorte y el QR siguen en la ficha.</p>' +
      (cards ? '<div class="v2-grid">' + cards + "</div>" : '<p class="v2-empty">Todavía no hay cupones vigentes.</p>') +
      "</section>"
    );
  }

  // Listing cards - one grid size, with photo and spaced metadata.
  function cardBlock(title, lead, cards) {
    const html = cards
      .map((item) => {
        const meta = catalogApi.cardMetadata(item);
        const photo = meta.photo
          ? '<img src="' + escapeHtml(meta.photo) + '" alt="' + escapeHtml(meta.title) + '">'
          : "";
        return (
          '<a class="v2-card" href="' +
          escapeHtml(meta.href) +
          '">' +
          '<div class="v2-card__photo">' +
          photo +
          "</div>" +
          '<div class="v2-card__body">' +
          '<p class="v2-card__kicker">' +
          escapeHtml(meta.kicker) +
          "</p>" +
          '<h3 class="v2-card__title">' +
          escapeHtml(meta.title) +
          "</h3>" +
          (meta.zone ? '<p class="v2-card__meta">' + escapeHtml(meta.zone) + "</p>" : "") +
          (meta.detail ? '<p class="v2-card__meta">' + escapeHtml(meta.detail) + "</p>" : "") +
          (meta.price ? '<p class="v2-card__price">' + escapeHtml(meta.price) + "</p>" : "") +
          '<span class="v2-card__action">Ver ficha</span>' +
          "</div></a>"
        );
      })
      .join("");
    return (
      '<section class="v2-catalog__block">' +
      '<h2 class="v2-catalog__heading">' +
      escapeHtml(title) +
      "</h2>" +
      '<p class="v2-catalog__lead">' +
      escapeHtml(lead) +
      "</p>" +
      (html ? '<div class="v2-grid">' + html + "</div>" : '<p class="v2-empty">No hay fichas publicadas en este rubro.</p>') +
      "</section>"
    );
  }

  function readJson(path) {
    return fetch(catalogApi.withBase(path)).then((res) => (res.ok ? res.json() : { items: [] }));
  }

  function readSeed() {
    return fetch(catalogApi.withBase("/portal-data/seed.json"))
      .then((res) => (res.ok ? res.json() : null))
      .then((seed) => seed || readJson("/data/portal-seed.json"));
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
})();
