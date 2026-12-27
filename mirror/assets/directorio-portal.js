// Directory bridge - open published listings and add stay filters without rewriting cards wholesale.
(function () {
  window.TURISMO_PORTAL_DIRECTORY = true;
  const roots = document.querySelectorAll("[data-directorio]");
  if (!roots.length) return;

  // Pages base - project GitHub Pages serves this preview under /turismoepuyen.
  function siteBase() {
    const path = location.pathname || "/";
    if (path === "/turismoepuyen" || path.indexOf("/turismoepuyen/") === 0) return "/turismoepuyen";
    return "";
  }

  // Listing URL - keep an already prefixed Pages path from being doubled.
  function listingHrefFor(slug) {
    const href = ["/prestadores", slug, ""].join("/");
    const base = siteBase();
    if (!base || href.indexOf(base + "/") === 0) return href;
    return base + href;
  }

  // Stay amenity catalog - directory filters beyond the Wifi-only checkbox.
  const STAY_AMENITY_OPTIONS = [
    ["wifi", "Wifi"],
    ["wifi_workspace", "Wifi teletrabajo"],
    ["heating_balanced", "Tiro balanceado"],
    ["heating_wood", "Calefacción a leña"],
    ["heating_floor", "Losa radiante"],
    ["ac", "Aire acondicionado"],
    ["tv", "TV"],
    ["smart_tv", "Smart TV"],
    ["linens", "Ropa blanca"],
    ["full_kitchen", "Cocina completa"],
    ["microwave", "Microondas"],
    ["kettle", "Pava eléctrica"],
    ["fridge", "Heladera"],
    ["dishes", "Vajilla"],
    ["grill", "Parrilla"],
    ["parking", "Estacionamiento"],
    ["pool", "Pileta"],
    ["jacuzzi", "Jacuzzi"],
    ["garden", "Jardín o patio"],
    ["firepit", "Fogón"],
    ["step_free", "Sin escalones"],
    ["wide_doors", "Puertas anchas"],
    ["accessible_parking", "Estacionamiento accesible"],
    ["bath_bars", "Barras de baño"],
    ["co_detector", "Detector CO"],
    ["smoke_detector", "Detector de humo"],
    ["extinguisher", "Matafuegos"],
    ["first_aid", "Botiquín"],
  ];

  fetch("/data/listings-index.json")
    .then((res) => (res.ok ? res.json() : { items: [] }))
    .then((index) => {
      const live = overlayLocalState(index.items || []);
      roots.forEach((root) => enhanceRoot(root, live));
    })
    .catch(() => {});

  function overlayLocalState(items) {
    try {
      const raw = localStorage.getItem("turismo-epuyen-portal-state-v2");
      if (!raw) return items;
      const state = JSON.parse(raw);
      return items.map((item) => {
        const provider = (state.providers || []).find(
          (row) => row.legacyId === item.legacyId && row.rubro === item.rubro,
        );
        if (!provider) return item;
        const listing = (state.listings || []).find((row) => row.providerId === provider.id) || {};
        const published = provider.publishStatus === "published" && provider.status === "active";
        const beds = (state.beds || []).filter((row) => row.listingId === listing.id);
        const hero = (state.photos || [])
          .filter((row) => row.listingId === listing.id && row.kind === "hero")
          .sort((a, b) => (a.heroRank || 99) - (b.heroRank || 99))[0];
        return {
          ...item,
          published,
          slug: provider.slug,
          title: listing.title || item.title,
          description: listing.description || item.description,
          zone: listing.zone || item.zone,
          price: listing.approximatePriceText ?? item.price,
          maxGuests: listing.maxGuests ?? item.maxGuests,
          propertyType: listing.propertyType ?? item.propertyType,
          placeType: listing.placeType ?? item.placeType,
          bedroomCount: listing.bedroomCount ?? item.bedroomCount,
          bathroomCount: listing.bathroomCount ?? item.bathroomCount,
          bedCount: beds.reduce((sum, row) => sum + (row.quantity || 0), 0) || item.bedCount,
          amenityIds: listing.amenityIds || item.amenityIds,
          pets: listing.pets ?? item.pets,
          familyOk: listing.familyOk ?? item.familyOk,
          freeCancellation: listing.freeCancellation ?? item.freeCancellation,
          selfCheckin: listing.selfCheckin ?? item.selfCheckin,
          hostLanguages: listing.hostLanguages || item.hostLanguages,
          locationHighlights: listing.locationHighlights || item.locationHighlights,
          categories: listing.categories || item.categories,
          heroPhoto: hero?.path || item.heroPhoto,
          unavailableDates: (state.unavailableDates || [])
            .filter((row) => row.listingId === listing.id)
            .map((row) => row.date),
          listingHref: published ? item.listingHref || listingHrefFor(provider.slug) : null,
        };
      });
    } catch {
      return items;
    }
  }

  function enhanceRoot(root, items) {
    const kind = root.getAttribute("data-kind") || "";
    const scoped = items.filter((item) => item.rubro === kind);
    injectFilters(root, kind, scoped);
    const apply = () => wireCards(root, scoped, kind);
    apply();
    const list = root.querySelector("[data-list]");
    if (list) new MutationObserver(apply).observe(list, { childList: true });
    const search = root.querySelector("[data-search]");
    search?.addEventListener("input", apply);
  }

  function injectFilters(root, kind, items) {
    if (root.querySelector("[data-portal-filters]")) return;
    const toolbar = root.querySelector(".directorio__toolbar");
    if (!toolbar) return;
    const box = document.createElement("div");
    box.setAttribute("data-portal-filters", "1");
    box.className = "directorio__portal-filters";
    if (kind === "stay") {
      box.innerHTML =
        '<label>Tipo <select data-filter-type><option value="">Todos</option><option value="cabin">Cabaña</option><option value="house">Casa</option><option value="apartment">Departamento</option><option value="hostel">Hostel</option><option value="camping">Camping / Glamping</option><option value="apartment_hotel">Apart hotel</option></select></label>' +
        '<label>Lugar <select data-filter-place><option value="">Todos</option><option value="entire">Alojamiento entero</option><option value="private_room">Habitación privada</option></select></label>' +
        '<label>Huéspedes <input data-filter-guests type="number" min="1" placeholder="Mín."></label>' +
        '<label>Dorm. <input data-filter-bedrooms type="number" min="0" placeholder="Mín."></label>' +
        '<label>Camas <input data-filter-beds type="number" min="0" placeholder="Mín."></label>' +
        '<label>Baños <input data-filter-baths type="number" min="0" placeholder="Mín."></label>' +
        '<label>Desde <input data-filter-in type="date"></label>' +
        '<label>Hasta <input data-filter-out type="date"></label>' +
        '<label>Precio máx. <input data-filter-price type="number" min="0" placeholder="ARS"></label>' +
        '<label>Idioma <select data-filter-lang><option value="">Todos</option><option value="lang_es">Español</option><option value="lang_en">Inglés</option><option value="lang_pt">Portugués</option></select></label>' +
        '<label>Destacado <select data-filter-highlight><option value="">Todos</option><option value="waterfront">Frente al lago/río</option><option value="great_views">Vistas increíbles</option><option value="forest">En el bosque/montaña</option><option value="central">Céntrico</option></select></label>' +
        '<label><input data-filter-pets type="checkbox"> Acepta mascotas</label>' +
        '<label><input data-filter-family type="checkbox"> Apto familias</label>' +
        '<label><input data-filter-cancel type="checkbox"> Cancelación gratuita</label>' +
        '<label><input data-filter-self type="checkbox"> Check-in autónomo</label>' +
        '<label>Comodidades <select data-filter-amenities multiple size="6">' +
        STAY_AMENITY_OPTIONS.map((row) => '<option value="' + row[0] + '">' + row[1] + "</option>").join("") +
        "</select></label>";
    } else {
      box.innerHTML =
        '<label>Zona <input data-filter-zone type="search" placeholder="Zona"></label>' +
        '<label><input data-filter-wifi type="checkbox"> Wifi</label>' +
        '<label><input data-filter-parking type="checkbox"> Estacionamiento</label>';
    }
    toolbar.appendChild(box);
    box.addEventListener("input", () => wireCards(root, items, kind));
    box.addEventListener("change", () => wireCards(root, items, kind));
  }

  function wireCards(root, items, kind) {
    const byKey = {};
    items.forEach((item) => {
      byKey[item.legacyId + "::" + item.rubro] = item;
      byKey[item.slug] = item;
    });
    const type = root.querySelector("[data-filter-type]")?.value || "";
    const place = root.querySelector("[data-filter-place]")?.value || "";
    const guests = Number(root.querySelector("[data-filter-guests]")?.value || 0);
    const bedrooms = Number(root.querySelector("[data-filter-bedrooms]")?.value || 0);
    const beds = Number(root.querySelector("[data-filter-beds]")?.value || 0);
    const baths = Number(root.querySelector("[data-filter-baths]")?.value || 0);
    const maxPrice = Number(root.querySelector("[data-filter-price]")?.value || 0);
    const lang = root.querySelector("[data-filter-lang]")?.value || "";
    const highlight = root.querySelector("[data-filter-highlight]")?.value || "";
    const pets = root.querySelector("[data-filter-pets]")?.checked;
    const family = root.querySelector("[data-filter-family]")?.checked;
    const cancel = root.querySelector("[data-filter-cancel]")?.checked;
    const selfCheckin = root.querySelector("[data-filter-self]")?.checked;
    const wifi = root.querySelector("[data-filter-wifi]")?.checked;
    const parking = root.querySelector("[data-filter-parking]")?.checked;
    const amenitySelect = root.querySelector("[data-filter-amenities]");
    const selectedAmenities = amenitySelect
      ? Array.from(amenitySelect.selectedOptions).map((option) => option.value)
      : [];
    const zone = (root.querySelector("[data-filter-zone]")?.value || "").toLowerCase();
    const checkIn = root.querySelector("[data-filter-in]")?.value || "";
    const checkOut = root.querySelector("[data-filter-out]")?.value || "";
    const query = (root.querySelector("[data-search]")?.value || "").trim().toLowerCase();
    root.querySelectorAll(".directorio__card").forEach((card) => {
      const id = card.getAttribute("data-id");
      const meta = byKey[id + "::" + kind] || byKey[id];
      if (!meta) return;
      let hide = false;
      if (kind === "stay" && type && meta.propertyType !== type) hide = true;
      if (kind === "stay" && place && meta.placeType !== place) hide = true;
      if (kind === "stay" && guests && (meta.maxGuests || 0) < guests) hide = true;
      if (kind === "stay" && bedrooms && (meta.bedroomCount || 0) < bedrooms) hide = true;
      if (kind === "stay" && beds && (meta.bedCount || 0) < beds) hide = true;
      if (kind === "stay" && baths && (meta.bathroomCount || 0) < baths) hide = true;
      if (pets && !meta.pets) hide = true;
      if (family && !meta.familyOk) hide = true;
      if (cancel && !meta.freeCancellation) hide = true;
      if (selfCheckin && !meta.selfCheckin) hide = true;
      if (wifi && !(meta.amenityIds || []).includes("wifi")) hide = true;
      if (parking && !(meta.amenityIds || []).includes("parking")) hide = true;
      if (selectedAmenities.length && !selectedAmenities.every((id) => (meta.amenityIds || []).includes(id))) hide = true;
      if (lang && !(meta.hostLanguages || []).includes(lang)) hide = true;
      if (highlight && !(meta.locationHighlights || []).includes(highlight)) hide = true;
      if (zone && !(meta.zone || "").toLowerCase().includes(zone)) hide = true;
      if (kind === "stay" && checkIn && checkOut && overlaps(checkIn, checkOut, meta.unavailableDates || [])) hide = true;
      if (maxPrice) {
        const price = parsePrice(meta.price);
        if (price !== null && price > maxPrice) hide = true;
      }
      if (query) {
        const hay = [meta.title, meta.zone, meta.description, card.textContent].join(" ").toLowerCase();
        if (!hay.includes(query)) hide = true;
      }
      card.style.display = hide ? "none" : "";
      const title = card.querySelector(".directorio__card-title");
      if (kind === "stay" && title) {
        let extra = card.querySelector("[data-stay-meta]");
        if (!extra) {
          extra = document.createElement("p");
          extra.setAttribute("data-stay-meta", "1");
          extra.className = "directorio__card-meta";
          title.after(extra);
        }
        extra.textContent = [meta.maxGuests ? meta.maxGuests + " huéspedes" : "", labelType(meta.propertyType)]
          .filter(Boolean)
          .join(" · ");
      }
      if (title) {
        let priceEl = card.querySelector("[data-card-price]");
        if (!priceEl) {
          priceEl = document.createElement("p");
          priceEl.setAttribute("data-card-price", "1");
          priceEl.className = "directorio__card-meta";
          (card.querySelector("[data-stay-meta]") || title).after(priceEl);
        }
        priceEl.textContent = meta.price ? meta.price : "";
      }
      card.classList.toggle("is-published", Boolean(meta.published && meta.listingHref));
      if (meta.heroPhoto) {
        const photo = card.querySelector(".directorio__card-photo");
        if (photo) photo.style.backgroundImage = "url('" + meta.heroPhoto + "')";
      }
      if (meta.published && meta.listingHref) {
        card.style.cursor = "pointer";
        card.onclick = (event) => {
          if (event.target.closest("[data-stop]")) return;
          event.preventDefault();
          event.stopPropagation();
          location.href = meta.listingHref;
        };
      } else {
        card.onclick = null;
      }
    });
  }

  function overlaps(checkIn, checkOut, blocked) {
    const set = new Set(blocked);
    const cursor = new Date(checkIn + "T00:00:00Z");
    const end = new Date(checkOut + "T00:00:00Z");
    while (cursor < end) {
      if (set.has(cursor.toISOString().slice(0, 10))) return true;
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    return false;
  }

  function parsePrice(text) {
    if (!text) return null;
    const match = String(text).replace(/\./g, "").match(/(\d+(?:[.,]\d+)?)/);
    if (!match) return null;
    return Number(match[1].replace(",", "."));
  }

  function labelType(id) {
    const map = {
      house: "Casa",
      cabin: "Cabaña",
      apartment: "Departamento",
      apartment_hotel: "Apart hotel",
      hostel: "Hostel",
      camping: "Camping / Glamping",
    };
    return map[id] || "";
  }
})();
