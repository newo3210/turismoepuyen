// V2 catalog helpers - same home search, coupon, and card rules as the portal service.
(function (root) {
  const SEARCH_PATHS = {
    stay: "/alojamientos/",
    food: "/gastronomia/",
    activity: "/actividades/",
    guide: "/guias/",
    service: "/servicios/",
  };

  const STAY_TYPE_LABELS = {
    house: "Casa",
    cabin: "Cabaña",
    apartment: "Departamento",
    apartment_hotel: "Apart hotel",
    hostel: "Hostel",
    camping: "Camping / Glamping",
  };

  const RUBRO_LABELS = {
    stay: "Dónde dormir",
    food: "Dónde comer",
    service: "Servicios",
    guide: "Qué hacer",
  };

  // Stay fact labels - short visitor words, preferred amenities first.
  const STAY_FACT_AMENITIES = [
    ["grill", "Parrilla"],
    ["pool", "Pileta"],
    ["wifi", "Wi-Fi"],
    ["wifi_workspace", "Wi-Fi"],
    ["parking", "Estacionamiento"],
    ["heating_wood", "Calefacción a leña"],
    ["full_kitchen", "Cocina completa"],
    ["jacuzzi", "Jacuzzi"],
  ];

  const HIGHLIGHT_LABELS = {
    waterfront: "Vista al lago",
    great_views: "Vistas",
    forest: "Bosque",
    central: "Céntrico",
  };

  const CARD_CATEGORY = {
    stay: "alojamiento",
    food: "gastronomia",
    guide: "actividades",
    service: "servicios",
  };

  function siteBase() {
    const path = location.pathname || "/";
    if (path === "/turismoepuyen" || path.indexOf("/turismoepuyen/") === 0) return "/turismoepuyen";
    return "";
  }

  function withBase(path) {
    const base = siteBase();
    if (!base || !path || path.indexOf("/") !== 0) return path;
    if (path === base || path.indexOf(base + "/") === 0) return path;
    return base + path;
  }

  function homeSearchHref(input) {
    const path = SEARCH_PATHS[input.rubro] || SEARCH_PATHS.stay;
    const params = [];
    const query = String(input.query || "").trim();
    if (query) params.push("q=" + encodeURIComponent(query));
    if (Number.isFinite(input.lat) && Number.isFinite(input.lng)) {
      params.push("lat=" + encodeURIComponent(String(input.lat)));
      params.push("lng=" + encodeURIComponent(String(input.lng)));
    }
    return withBase(params.length ? path + "?" + params.join("&") : path);
  }

  function selectHomeCoupons(coupons, listings, providers, today, limit) {
    const listingById = {};
    const providerById = {};
    (listings || []).forEach((row) => {
      listingById[row.id] = row;
    });
    (providers || []).forEach((row) => {
      providerById[row.id] = row;
    });
    return (coupons || [])
      .filter((coupon) => coupon.stock > 0 && coupon.expiresAt >= today)
      .map((coupon) => {
        const listing = listingById[coupon.listingId];
        const provider = listing ? providerById[listing.providerId] : null;
        if (!listing || listing.publishStatus !== "published") return null;
        if (!provider || provider.publishStatus !== "published" || provider.status !== "active") return null;
        return Object.assign({}, coupon, {
          slug: provider.slug,
          listingHref: withBase("/prestadores/" + provider.slug + "/"),
        });
      })
      .filter(Boolean)
      .slice(0, limit || 6);
  }

  function selectHomeCards(items, rubro, limit) {
    return (items || [])
      .filter((item) => item.published && item.rubro === rubro && item.listingHref)
      .slice()
      .sort((a, b) => (b.rankScore || 0) - (a.rankScore || 0))
      .slice(0, limit || 6)
      .map((item) =>
        Object.assign({}, item, {
          listingHref: withBase(item.listingHref),
          heroPhoto: item.heroPhoto ? withBase(item.heroPhoto) : item.heroPhoto,
        }),
      );
  }

  function cardMetadata(item) {
    const kicker =
      item.rubro === "stay"
        ? STAY_TYPE_LABELS[item.propertyType || ""] || RUBRO_LABELS.stay
        : RUBRO_LABELS[item.rubro] || "";
    return {
      title: item.title,
      kicker: kicker,
      zone: item.zone || "",
      detail: item.maxGuests ? item.maxGuests + " huéspedes" : "",
      price: item.price || "",
      href: item.listingHref || "",
      photo: item.heroPhoto || "",
    };
  }

  // Card view - stay, food, and activity layouts from published fields only.
  function cardView(item) {
    const photos = uniquePhotos(item.photos, item.heroPhoto).map(withBase);
    const listingHref = item.listingHref || "";
    const base = {
      id: item.slug,
      title: item.title,
      photos: photos,
      listingHref: listingHref,
      rating: "",
      note: publicNote(item.description),
      initials: initialsFor(item.title),
      category: CARD_CATEGORY[item.rubro] || "",
    };

    if (item.rubro === "stay") {
      const type = STAY_TYPE_LABELS[item.propertyType || ""] || "";
      return Object.assign(base, {
        variant: "stay",
        badge: [type, item.zone || ""].filter(Boolean).join(" · "),
        facts: stayFacts(item),
        pills: [],
        priceLabel: priceLabel(item.price),
        actionLabel: "Consultar disponibilidad",
        actionHref: listingHref,
        statusLabel: "",
      });
    }

    if (item.rubro === "food") {
      const whatsapp = digits(item.whatsapp);
      return Object.assign(base, {
        variant: "food",
        badge: (item.categories || [])[0] || RUBRO_LABELS.food,
        facts: item.zone ? [item.zone] : [],
        pills: (item.categories || []).slice(0, 4),
        priceLabel: priceLabel(item.price),
        actionLabel: whatsapp ? "Pedir por WhatsApp" : "Ver menú",
        actionHref: whatsapp ? "https://wa.me/" + whatsapp : listingHref,
        statusLabel: item.zone || "",
      });
    }

    if (item.rubro === "guide") {
      return Object.assign(base, {
        variant: "activity",
        badge: (item.categories || [])[0] || "Experiencia",
        facts: [item.zone || "", item.familyOk ? "Familiar" : ""].filter(Boolean),
        pills: [],
        priceLabel: priceLabel(item.price),
        actionLabel: "Ver Experiencia",
        actionHref: listingHref,
        statusLabel: "",
      });
    }

    return Object.assign(base, {
      variant: "service",
      badge: RUBRO_LABELS.service,
      facts: item.zone ? [item.zone] : [],
      pills: [],
      priceLabel: priceLabel(item.price),
      actionLabel: "Ver ficha",
      actionHref: listingHref,
      statusLabel: "",
    });
  }

  // Seed join - hero photos and WhatsApp keyed by provider slug.
  function enrichFromSeed(item, seed) {
    const next = Object.assign({}, item);
    const providers = (seed && seed.providers) || [];
    const listings = (seed && seed.listings) || [];
    const photos = (seed && seed.photos) || [];
    const provider = providers.find((row) => row.slug === item.slug);
    const listing = provider ? listings.find((row) => row.providerId === provider.id) : null;
    if (listing && listing.whatsapp) next.whatsapp = listing.whatsapp;
    if (listing) {
      const heroPhotos = photos
        .filter((photo) => photo.listingId === listing.id && photo.kind === "hero" && photo.path)
        .sort((a, b) => (a.heroRank || a.sort || 99) - (b.heroRank || b.sort || 99))
        .map((photo) => photo.path);
      if (heroPhotos.length) next.photos = heroPhotos;
    }
    return next;
  }

  function stayFacts(item) {
    const facts = [];
    if (item.maxGuests) facts.push(item.maxGuests + " huéspedes");
    if (item.bedroomCount) facts.push(item.bedroomCount + " dorm.");
    const amenities = item.amenityIds || [];
    STAY_FACT_AMENITIES.forEach((row) => {
      if (facts.length >= 3) return;
      if (amenities.indexOf(row[0]) !== -1 && facts.indexOf(row[1]) === -1) facts.push(row[1]);
    });
    const highlight = (item.locationHighlights || []).map((id) => HIGHLIGHT_LABELS[id]).filter(Boolean)[0];
    if (highlight && facts.length < 4) facts.push(highlight);
    return facts.slice(0, 4);
  }

  function priceLabel(price) {
    const text = String(price || "").trim();
    if (!text) return "Consultar precio";
    if (/^desde\b/i.test(text) || /consultar/i.test(text)) return text;
    return "Desde " + text;
  }

  function publicNote(description) {
    const text = String(description || "").trim();
    if (!text || /^datos de prueba/i.test(text)) return "";
    return text.length > 110 ? text.slice(0, 107).trim() + "…" : text;
  }

  function uniquePhotos(photos, hero) {
    const rows = (photos || []).concat([hero || ""]).map((path) => String(path || "").trim()).filter(Boolean);
    return rows.filter((path, index) => rows.indexOf(path) === index).slice(0, 5);
  }

  function digits(value) {
    return String(value || "").replace(/\D/g, "");
  }

  function initialsFor(title) {
    return String(title || "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  }

  root.TURISMO_V2_CATALOG = {
    homeSearchHref: homeSearchHref,
    selectHomeCoupons: selectHomeCoupons,
    selectHomeCards: selectHomeCards,
    cardMetadata: cardMetadata,
    cardView: cardView,
    enrichFromSeed: enrichFromSeed,
    withBase: withBase,
  };
})(window);
