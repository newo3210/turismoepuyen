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

  Promise.all([readJson("/data/listings-index.json"), readSeed()])
    .then((pair) => {
      const live = overlayLocalState(pair[0].items || []);
      roots.forEach((root) => enhanceRoot(root, live, pair[1] || {}));
    })
    .catch(() => {});

  function readJson(path) {
    const catalogApi = window.TURISMO_V2_CATALOG;
    const href = catalogApi && catalogApi.withBase ? catalogApi.withBase(path) : path;
    return fetch(href).then((res) => (res.ok ? res.json() : { items: [] }));
  }

  function readSeed() {
    return readJson("/portal-data/seed.json").then((seed) => {
      if (seed && seed.providers) return seed;
      return readJson("/data/portal-seed.json");
    });
  }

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

  function enhanceRoot(root, items, seed) {
    const kind = root.getAttribute("data-kind") || "";
    const scoped = items.filter((item) => item.rubro === kind);
    injectFilters(root, kind, scoped, seed);
    // Home amenity shortcut - check the matching stay filter from ?amenity=.
    const requestedAmenity = (new URLSearchParams(location.search).get("amenity") || "").replace(/[^a-z0-9_]/gi, "");
    if (kind === "stay" && requestedAmenity) {
      const amenityBox = root.querySelector('[data-filter-amenity][value="' + requestedAmenity + '"]');
      if (amenityBox) {
        amenityBox.checked = true;
        amenityBox.closest("details")?.setAttribute("open", "");
      }
    }
    const apply = () => wireCards(root, scoped, kind, seed);
    apply();
    const list = root.querySelector("[data-list]");
    if (list) new MutationObserver(apply).observe(list, { childList: true });
    const search = root.querySelector("[data-search]");
    search?.addEventListener("input", apply);
  }

  function injectFilters(root, kind, items, seed) {
    if (root.querySelector("[data-portal-filters]")) return;
    const toolbar = root.querySelector(".directorio__toolbar");
    if (!toolbar) return;
    const box = document.createElement("div");
    box.setAttribute("data-portal-filters", "1");
    box.className = "directorio__portal-filters";
    if (kind === "stay") {
      // Stay filters - listing facts stay in a card; the rest opens in grouped sections.
      box.innerHTML =
        '<div class="directorio__filter-card">' +
        '<div class="directorio__stay-primary">' +
        '<label><span>Huéspedes</span><input data-filter-guests type="number" min="1" placeholder="Cuántos"></label>' +
        '<label><span>Llegada</span><input data-filter-in type="date"></label>' +
        '<label><span>Salida</span><input data-filter-out type="date"></label>' +
        '<details class="directorio__more">' +
        '<summary>Filtros <span data-filter-count></span></summary>' +
        '<div class="directorio__more-body">' +
        '<section class="directorio__filter-group"><h3>Tipo de alojamiento</h3>' +
        '<label><span>Tipo</span><select data-filter-type><option value="">Todos</option><option value="cabin">Cabaña</option><option value="house">Casa</option><option value="apartment">Departamento</option><option value="hostel">Hostel</option><option value="camping">Camping / Glamping</option><option value="apartment_hotel">Apart hotel</option></select></label>' +
        '<label><span>Lugar</span><select data-filter-place><option value="">Todos</option><option value="entire">Alojamiento entero</option><option value="private_room">Habitación privada</option></select></label>' +
        "</section>" +
        '<section class="directorio__filter-group"><h3>Capacidad</h3>' +
        '<label><span>Dormitorios</span><input data-filter-bedrooms type="number" min="0" placeholder="Mín."></label>' +
        '<label><span>Camas</span><input data-filter-beds type="number" min="0" placeholder="Mín."></label>' +
        '<label><span>Baños</span><input data-filter-baths type="number" min="0" placeholder="Mín."></label>' +
        "</section>" +
        '<section class="directorio__filter-group"><h3>Precio</h3>' +
        '<label><span>Precio máx.</span><input data-filter-price type="number" min="0" placeholder="ARS"></label>' +
        '<p class="directorio__filter-note" data-price-note hidden>No hay tarifas numéricas para filtrar. La mayoría de las fichas dice Consultar tarifa.</p>' +
        "</section>" +
        '<section class="directorio__filter-group"><h3>Estadía</h3>' +
        '<label><span>Idioma</span><select data-filter-lang><option value="">Todos</option><option value="lang_es">Español</option><option value="lang_en">Inglés</option><option value="lang_pt">Portugués</option></select></label>' +
        '<label><span>Destacado</span><select data-filter-highlight><option value="">Todos</option><option value="waterfront">Frente al lago/río</option><option value="great_views">Vistas increíbles</option><option value="forest">En el bosque/montaña</option><option value="central">Céntrico</option></select></label>' +
        '<label class="directorio__rule"><input data-filter-pets type="checkbox"> Acepta mascotas</label>' +
        '<label class="directorio__rule"><input data-filter-family type="checkbox"> Apto familias</label>' +
        '<label class="directorio__rule"><input data-filter-cancel type="checkbox"> Cancelación gratuita</label>' +
        '<label class="directorio__rule"><input data-filter-self type="checkbox"> Check-in autónomo</label>' +
        "</section>" +
        '<fieldset class="directorio__amenities" data-filter-amenities><legend>Comodidades</legend>' +
        STAY_AMENITY_OPTIONS.map(
          (row) =>
            '<label><input type="checkbox" data-filter-amenity value="' +
            row[0] +
            '"> ' +
            row[1] +
            "</label>",
        ).join("") +
        "</fieldset>" +
        '<button type="button" class="directorio__clear" data-filter-clear>Limpiar filtros</button>' +
        "</div></details></div></div>";
    } else {
      box.innerHTML =
        '<label>Zona <input data-filter-zone type="search" placeholder="Zona"></label>' +
        '<label><input data-filter-wifi type="checkbox"> Wifi</label>' +
        '<label><input data-filter-parking type="checkbox"> Estacionamiento</label>';
    }
    toolbar.appendChild(box);
    box.addEventListener("input", () => wireCards(root, items, kind, seed));
    box.addEventListener("change", () => wireCards(root, items, kind, seed));
    box.querySelector("[data-filter-clear]")?.addEventListener("click", () => {
      box.querySelectorAll("input, select").forEach((field) => {
        if (field.type === "checkbox") field.checked = false;
        else field.value = "";
      });
      wireCards(root, items, kind, seed);
    });
  }

  function wireCards(root, items, kind, seed) {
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
    const selectedAmenities = Array.from(root.querySelectorAll("[data-filter-amenity]:checked")).map(
      (option) => option.value,
    );
    const priceInput = root.querySelector("[data-filter-price]");
    const priceNote = root.querySelector("[data-price-note]");
    const hasNumericPrice = items.some((item) => parsePrice(item.price) !== null);
    if (priceInput) {
      priceInput.disabled = !hasNumericPrice;
      if (!hasNumericPrice) priceInput.value = "";
    }
    if (priceNote) priceNote.hidden = hasNumericPrice;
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
        if (price === null || price > maxPrice) hide = true;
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
      const photo = card.querySelector(".directorio__card-photo");
      if (photo && meta.heroPhoto) {
        let img = photo.querySelector("img");
        if (!img) {
          img = document.createElement("img");
          photo.appendChild(img);
        }
        img.src = meta.heroPhoto;
        img.alt = meta.title || card.querySelector(".directorio__card-title")?.textContent || "";
      }
      // Photo flag - keep the highlight inside the photograph, above the image.
      if (photo) {
        const labels = {
          waterfront: "Frente al lago",
          great_views: "Vistas",
          forest: "Bosque",
          central: "Céntrico",
        };
        const highlight = (meta.locationHighlights || [])[0];
        let flag = photo.querySelector("[data-card-flag]");
        if (highlight && labels[highlight]) {
          if (!flag) {
            flag = document.createElement("span");
            flag.setAttribute("data-card-flag", "1");
            flag.className = "directorio__card-flag";
            photo.appendChild(flag);
          }
          flag.textContent = labels[highlight];
        } else if (flag) {
          flag.remove();
        }
      }
      // Card access - keyboard and a single listing link for published stays.
      card.tabIndex = 0;
      card.setAttribute("role", meta.published && meta.listingHref ? "link" : "button");
      card.setAttribute(
        "aria-label",
        (meta.published && meta.listingHref ? "Ver ficha de " : "Abrir ficha de ") +
          (meta.title || card.querySelector(".directorio__card-title")?.textContent || ""),
      );
      card.onkeydown = (event) => {
        if (event.target !== card) return;
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        card.click();
      };
      if (meta.published && meta.listingHref) {
        card.setAttribute("data-listing-href", meta.listingHref);
        card.style.cursor = "pointer";
        const actions = card.querySelector(".directorio__card-actions");
        if (actions && !actions.querySelector("[data-listing-link]")) {
          const link = document.createElement("a");
          link.className = "directorio__btn directorio__btn--listing";
          link.href = meta.listingHref;
          link.setAttribute("data-listing-link", "1");
          link.setAttribute("data-stop", "1");
          link.textContent = "Ver ficha";
          actions.insertBefore(link, actions.firstChild);
        }
        actions?.querySelectorAll("a").forEach((anchor) => {
          if (anchor.textContent.trim() === "Ver ficha" && !anchor.hasAttribute("data-listing-link")) {
            anchor.remove();
          }
        });
        card.onclick = (event) => {
          if (event.target.closest("[data-stop]")) return;
          event.preventDefault();
          event.stopPropagation();
          location.href = meta.listingHref;
        };
      } else {
        card.removeAttribute("data-listing-href");
        card.onclick = null;
      }
      if ((kind === "stay" || kind === "food") && meta.published && meta.listingHref) {
        paintVariantCard(card, meta, seed, kind);
      }
    });
    syncVisibleDirectory(root, kind);
  }

  // Visible set - keep the count, empty state, and map pins aligned with the cards.
  function syncVisibleDirectory(root, kind) {
    const list = root.querySelector("[data-list]");
    if (!list) return;
    const cards = Array.from(list.querySelectorAll(".directorio__card"));
    const visible = cards.filter((card) => card.style.display !== "none");
    let status = list.querySelector("[data-directory-status]");
    if (!status) {
      status = document.createElement("p");
      status.setAttribute("data-directory-status", "1");
      list.insertBefore(status, list.firstChild);
    }
    if (!cards.length) {
      status.hidden = true;
    } else if (!visible.length) {
      status.hidden = false;
      status.className = "directorio__empty";
      status.textContent =
        kind === "stay"
          ? "Ningún alojamiento coincide con estos filtros. Probá limpiarlos o cambiar la búsqueda."
          : "Ningún resultado coincide con estos filtros. Probá cambiar la búsqueda.";
    } else {
      status.hidden = false;
      status.className = "directorio__count";
      const noun = kind === "stay" ? (visible.length === 1 ? "alojamiento" : "alojamientos") : "resultados";
      status.textContent = visible.length + " " + noun;
    }
    const count = root.querySelector("[data-filter-count]");
    if (count) {
      const active = countActiveFilters(root);
      count.textContent = active ? "(" + active + ")" : "";
    }
    root.dispatchEvent(
      new CustomEvent("directorio:visible", {
        detail: { ids: visible.map((card) => card.getAttribute("data-id")) },
      }),
    );
  }

  // Active stay filters - badge the disclosure so hidden choices stay visible.
  function countActiveFilters(root) {
    let active = 0;
    root.querySelectorAll(".directorio__more input, .directorio__more select").forEach((field) => {
      if (field.disabled) return;
      if (field.type === "checkbox") {
        if (field.checked) active += 1;
      } else if (String(field.value || "").trim()) {
        active += 1;
      }
    });
    return active;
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

  // Variant card - keep the directory root and data-id, and paint the stay or food layout.
  function paintVariantCard(card, meta, seed, kind) {
    const catalogApi = window.TURISMO_V2_CATALOG;
    const cardsApi = window.TURISMO_V2_CARDS;
    if (!catalogApi || !cardsApi) return;
    if (!card.getAttribute("data-card-actions")) {
      const actions = card.querySelector(".directorio__card-actions");
      if (actions) card.setAttribute("data-card-actions", actions.innerHTML);
      const wa = card.querySelector('a[href*="wa.me"]');
      if (wa && !meta.whatsapp) card.setAttribute("data-card-wa", wa.getAttribute("href") || "");
    }
    const enriched = catalogApi.enrichFromSeed(
      Object.assign({}, meta, {
        rubro: kind,
        whatsapp: meta.whatsapp || card.getAttribute("data-card-wa") || "",
        listingHref: catalogApi.withBase(meta.listingHref),
        heroPhoto: meta.heroPhoto ? catalogApi.withBase(meta.heroPhoto) : meta.heroPhoto,
      }),
      seed || {},
    );
    const view = catalogApi.cardView(enriched);
    const wrap = document.createElement("div");
    wrap.innerHTML = cardsApi.renderCard(view, {
      titleClass: "directorio__card-title",
    });
    const article = wrap.firstElementChild;
    if (!article) return;
    card.className = "directorio__card is-published " + article.className;
    card.setAttribute("data-category", view.category);
    card.innerHTML = article.innerHTML;
    const extraHtml = card.getAttribute("data-card-actions") || "";
    if (extraHtml) {
      const extra = document.createElement("div");
      extra.className = "directorio__card-extra directorio__card-actions";
      extra.innerHTML = extraHtml;
      extra.querySelectorAll("a").forEach((anchor) => {
        const label = anchor.textContent.trim();
        if (label === "Ver ficha") anchor.remove();
        if (view.actionHref.indexOf("wa.me") !== -1 && (anchor.getAttribute("href") || "").indexOf("wa.me") !== -1) {
          anchor.remove();
        }
      });
      if (extra.querySelector("a")) card.appendChild(extra);
    }
    cardsApi.bind(document);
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
