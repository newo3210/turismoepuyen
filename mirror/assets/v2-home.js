// V2 home catalog - search, nearby location, provider grids, activity banners, and coupon banners.
(function () {
  if (!document.body.classList.contains("home")) return;
  const catalogApi = window.TURISMO_V2_CATALOG;
  const cardsApi = window.TURISMO_V2_CARDS;
  if (!catalogApi || !cardsApi) return;
  cardsApi.bind(document);

  // Published activities - titles, excerpts, photos, and pages already on /actividades/.
  const HOME_ACTIVITIES = [
    {
      title: "Senderismo",
      excerpt: "Parque Municipal con miradores, área de recreación y senderos turísticos entre bosques y aguas puras.",
      photo: "https://turismoepuyen.com.ar/wp-content/uploads/2024/04/conocenos.webp",
      href: "/senderismo/",
    },
    {
      title: "Pesca",
      excerpt: "Con guías habilitados podés experimentar la pesca de Epuyén.",
      photo: "/actividades/pesca2.jpeg",
      href: "/actividades/",
    },
    {
      title: "Laguna Las Mercedes",
      excerpt: "En la reserva El Coihue, a 12 km del casco urbano por ruta 70 hacia El Maitén, con acceso de ripio.",
      photo: "https://turismoepuyen.com.ar/wp-content/uploads/elementor/thumbs/maxresdefault-qnhm3tcdh6dzr09cuf8fc6uqx0doo52ta3vl6ladyk.jpg",
      href: "/laguna-las-mercedes/",
    },
    {
      title: "Centro Cultural Antú Quillén",
      excerpt: "Más de 20 años de arte y cultura en Puerto Bonito, en un entorno natural único.",
      photo: "https://turismoepuyen.com.ar/wp-content/uploads/2024/05/CoeRNgpHTNRzmvo-800x450-noPad-1.jpg",
      href: "/centro-cultural-antuquillen/",
    },
    {
      title: "Stupa de Samantabhadra",
      excerpt: "Monumento budista de 12 metros, abierto de día todo el año, con banderas de oración y ruedas.",
      photo: "/media/stupa/stupa.jpg",
      href: "/stupa-de-samantabhadra/",
    },
    {
      title: "Molino Harinero",
      excerpt: "A orillas del río Minas: molienda artesanal desde 1914, con harinas de la zona y visita al público.",
      photo: "https://turismoepuyen.com.ar/wp-content/uploads/2024/05/molino.jpg",
      href: "/actividades/",
    },
    {
      title: "Piedra Pintada",
      excerpt: "Registro histórico de cientos de años que marca el asombro de comunidades ancestrales por los arcoíris de Epuyén.",
      photo: "/actividades/piedrapintada2.jpg",
      href: "/senderismo/#piedrapintada",
    },
  ];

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

  // Catalog renderer - stay and food grids, then activity banners; coupons stay in the tail.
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
      activityBlock();
    tailInner.innerHTML = couponBlock(coupons, photoBySlug);
    bindCouponTear(tailInner);
  }

  // Activity banners - tall horizontal rows for the published activities, not guides or services.
  function activityBlock() {
    const rows = HOME_ACTIVITIES.map((item) => {
      return (
        '<a class="v2-activity-banner" href="' +
        escapeHtml(catalogApi.withBase(item.href)) +
        '">' +
        '<img src="' +
        escapeHtml(catalogApi.withBase(item.photo)) +
        '" alt="' +
        escapeHtml(item.title) +
        '">' +
        '<span class="v2-activity-banner__copy">' +
        "<strong>" +
        escapeHtml(item.title) +
        "</strong>" +
        "<span>" +
        escapeHtml(item.excerpt) +
        "</span>" +
        "</span></a>"
      );
    }).join("");
    return (
      '<section class="v2-catalog__block" aria-labelledby="v2-que-hacer">' +
      '<h2 class="v2-catalog__heading" id="v2-que-hacer">Qué hacer</h2>' +
      '<p class="v2-catalog__lead">Actividades publicadas para recorrer Epuyén.</p>' +
      '<div class="v2-activity-banners">' +
      rows +
      "</div></section>"
    );
  }

  // Coupon banners - wide photo strips that carry the coupon id to the microsite.
  function couponBlock(coupons, photoBySlug) {
    const cards = coupons
      .map((coupon) => {
        const photo = photoBySlug[coupon.slug] || "";
        const href = couponHref(coupon);
        return (
          '<a class="v2-coupon" href="' +
          escapeHtml(href) +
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
      '<p class="v2-catalog__lead">Beneficios vigentes de prestadores publicados. El cupón se carga en la ficha y se reclama al enviar la consulta.</p>' +
      (cards ? '<div class="v2-coupons">' + cards + "</div>" : '<p class="v2-empty">Todavía no hay cupones vigentes.</p>') +
      "</section>"
    );
  }

  // Coupon href - listing path plus the coupon id query.
  function couponHref(coupon) {
    const base = coupon.listingHref || "";
    const join = base.indexOf("?") >= 0 ? "&" : "?";
    return base + join + "cupon=" + encodeURIComponent(coupon.id || "");
  }

  // Coupon tear - short split animation, then open the microsite with that coupon.
  function bindCouponTear(root) {
    root.querySelectorAll("a.v2-coupon").forEach((link) => {
      link.addEventListener("click", (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        const href = link.getAttribute("href");
        if (!href) return;
        event.preventDefault();
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduce) {
          location.href = href;
          return;
        }
        const photo = link.querySelector("img");
        if (photo && !link.querySelector(".v2-coupon__tear-right")) {
          const right = photo.cloneNode(true);
          right.className = "v2-coupon__tear-right";
          right.alt = "";
          link.insertBefore(right, link.querySelector(".v2-coupon__copy"));
        }
        link.classList.add("is-tearing");
        window.setTimeout(() => {
          location.href = href;
        }, 520);
      });
    });
  }

  // Listing cards - stay and food keep their own layout.
  function cardBlock(title, lead, cards, seed, rubro) {
    const html = cards
      .map((item) => {
        const view = catalogApi.cardView(catalogApi.enrichFromSeed(item, seed || {}));
        return cardsApi.renderCard(view);
      })
      .join("");
    const gridClass = rubro === "stay" ? "v2-grid v2-grid--stay" : "v2-grid v2-grid--food";
    const credit =
      rubro === "food"
        ? '<p class="v2-catalog__credit">Las fotos de comida son de demostración. <a href="' +
          escapeHtml(catalogApi.withBase("/media/gastronomia/creditos.html")) +
          '">Créditos y licencias</a>.</p>'
        : "";
    return (
      '<section class="v2-catalog__block">' +
      '<h2 class="v2-catalog__heading">' +
      escapeHtml(title) +
      "</h2>" +
      '<p class="v2-catalog__lead">' +
      escapeHtml(lead) +
      "</p>" +
      credit +
      (html ? '<div class="' + gridClass + '">' + html + "</div>" : '<p class="v2-empty">No hay fichas publicadas en este rubro.</p>') +
      "</section>"
    );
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
