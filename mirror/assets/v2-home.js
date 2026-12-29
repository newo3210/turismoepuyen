// V2 home catalog - search, nearby location, provider grids, and coupon banners.
(function () {
  if (!document.body.classList.contains("home")) return;
  const catalogApi = window.TURISMO_V2_CATALOG;
  const cardsApi = window.TURISMO_V2_CARDS;
  if (!catalogApi || !cardsApi) return;
  cardsApi.bind(document);

  const HIGHLIGHT_LABELS = {
    waterfront: "Frente al lago",
    great_views: "Vistas",
    forest: "Bosque",
    central: "Céntrico",
  };

  const searchMount = document.querySelector("[data-v2-search]");
  const catalogMount = document.querySelector("[data-v2-catalog]");
  const catalogTail = document.querySelector("[data-v2-catalog-tail]");
  if (!searchMount || !catalogMount || !catalogTail) return;

  bindSearch(searchMount);
  const leadInner = catalogMount.querySelector("[data-v2-catalog-lead]") || catalogMount;
  const tailInner = catalogTail.querySelector("[data-v2-catalog-tail-inner]") || catalogTail;
  leadInner.innerHTML = '<p class="v2-empty">Cargando el catálogo…</p>';
  // Catalog boot - paint listing grids even if the coupon seed is slow.
  readJson("/data/listings-index.json")
    .then((index) => {
      renderCatalog(leadInner, tailInner, index.items || [], { coupons: [], listings: [], providers: [] });
      return readSeed()
        .then((seed) => {
          renderCatalog(leadInner, tailInner, index.items || [], seed);
        })
        .catch(() => {});
    })
    .catch(() => {
      leadInner.innerHTML = '<p class="v2-empty">No se pudo cargar el catálogo. Probá de nuevo más tarde.</p>';
    });

  // Search submit - typed query or current location open the matching directory.
  function bindSearch(root) {
    const form = root.querySelector("[data-v2-search-form]");
    const status = root.querySelector("[data-v2-near-status]");
    form?.addEventListener("submit", (event) => {
      event.preventDefault();
      location.href = catalogApi.homeSearchHref(searchInput(root));
    });
    root.querySelector("[data-v2-near]")?.addEventListener("click", () => {
      if (!navigator.geolocation) {
        showStatus(status, "Este navegador no puede compartir tu ubicación.");
        return;
      }
      showStatus(status, "Buscando tu ubicación…");
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const input = searchInput(root);
          input.lat = position.coords.latitude;
          input.lng = position.coords.longitude;
          location.href = catalogApi.homeSearchHref(input);
        },
        () => {
          showStatus(status, "No se pudo usar tu ubicación. Probá de nuevo o escribí una zona.");
        },
        { enableHighAccuracy: true, timeout: 10000 },
      );
    });
  }

  // Search fields - rubro and free text from the large home bar.
  function searchInput(root) {
    return {
      rubro: root.querySelector("[data-v2-rubro]")?.value || "stay",
      query: root.querySelector("[data-v2-query]")?.value || "",
    };
  }

  function showStatus(node, message) {
    if (!node) return;
    node.hidden = false;
    node.textContent = message;
  }

  // Catalog renderer - stay, food, and guide grids first; services and coupons after the discovery sections.
  function renderCatalog(leadInner, tailInner, items, seed) {
    const today = new Date().toISOString().slice(0, 10);
    const photoBySlug = {};
    (items || []).forEach((item) => {
      if (item.slug && item.heroPhoto) photoBySlug[item.slug] = catalogApi.withBase(item.heroPhoto);
    });
    const coupons = catalogApi.selectHomeCoupons(
      seed.coupons || [],
      seed.listings || [],
      seed.providers || [],
      today,
      6,
    );
    leadInner.innerHTML =
      cardBlock("Dónde dormir", "Cabañas y alojamientos publicados, con zona, capacidad y ficha.", catalogApi.selectHomeCards(items, "stay", 6), seed, "stay") +
      cardBlock("Dónde comer", "Gastronomía publicada, con zona, tipo de cocina y contacto.", catalogApi.selectHomeCards(items, "food", 6), seed, "food") +
      cardBlock("Qué hacer", "Guías y experiencias publicadas.", catalogApi.selectHomeCards(items, "guide", 6), seed, "guide");
    tailInner.innerHTML =
      cardBlock("Servicios", "Servicios publicados para completar la visita.", catalogApi.selectHomeCards(items, "service", 6), seed, "service") +
      couponBlock(coupons, photoBySlug);
  }

  // Coupon banners - wide photo strips with title and expiry on the right.
  function couponBlock(coupons, photoBySlug) {
    const cards = coupons
      .map((coupon) => {
        const photo = photoBySlug[coupon.slug] || "";
        return (
          '<a class="v2-coupon" href="' +
          escapeHtml(coupon.listingHref) +
          '">' +
          (photo ? '<img src="' + escapeHtml(photo) + '" alt="">' : "") +
          '<span class="v2-coupon__copy">' +
          '<strong class="v2-coupon__title">' +
          escapeHtml(coupon.title) +
          "</strong>" +
          '<span class="v2-coupon__expiry">Vence ' +
          escapeHtml(formatExpiry(coupon.expiresAt)) +
          "</span>" +
          "</span></a>"
        );
      })
      .join("");
    return (
      '<section class="v2-catalog__block" aria-labelledby="v2-cupones">' +
      '<h2 class="v2-catalog__heading" id="v2-cupones">Ofertas y cupones</h2>' +
      '<p class="v2-catalog__lead">Beneficios vigentes de prestadores publicados. El recorte y el QR siguen en la ficha.</p>' +
      (cards ? '<div class="v2-coupons">' + cards + "</div>" : '<p class="v2-empty">Todavía no hay cupones vigentes.</p>') +
      "</section>"
    );
  }

  // Listing cards - stay, food, and guides use their own layout; services keep the generic card.
  function cardBlock(title, lead, cards, seed, rubro) {
    const html = cards
      .map((item) => {
        if (rubro === "service") return genericCard(item);
        const view = catalogApi.cardView(catalogApi.enrichFromSeed(item, seed || {}));
        return cardsApi.renderCard(view);
      })
      .join("");
    const gridClass =
      rubro === "stay" ? "v2-grid v2-grid--stay" : rubro === "food" ? "v2-grid v2-grid--food" : rubro === "guide" ? "v2-grid v2-grid--activity" : "v2-grid";
    return (
      '<section class="v2-catalog__block">' +
      '<h2 class="v2-catalog__heading">' +
      escapeHtml(title) +
      "</h2>" +
      '<p class="v2-catalog__lead">' +
      escapeHtml(lead) +
      "</p>" +
      (html ? '<div class="' + gridClass + '">' + html + "</div>" : '<p class="v2-empty">No hay fichas publicadas en este rubro.</p>') +
      "</section>"
    );
  }

  function genericCard(item) {
    const meta = catalogApi.cardMetadata(item);
    const photo = meta.photo
      ? '<img src="' + escapeHtml(meta.photo) + '" alt="' + escapeHtml(meta.title) + '">'
      : "";
    const flag = highlightLabel(item);
    return (
      '<a class="v2-card" href="' +
      escapeHtml(meta.href) +
      '">' +
      '<div class="v2-card__photo">' +
      photo +
      (flag ? '<span class="v2-card__flag">' + escapeHtml(flag) + "</span>" : "") +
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
  }

  function highlightLabel(item) {
    const first = (item.locationHighlights || [])[0];
    return first ? HIGHLIGHT_LABELS[first] || "" : "";
  }

  function formatExpiry(value) {
    const parts = String(value || "").split("-");
    if (parts.length !== 3) return value || "";
    return parts[2] + "/" + parts[1] + "/" + parts[0];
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
