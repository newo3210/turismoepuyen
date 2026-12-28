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

  root.TURISMO_V2_CATALOG = {
    homeSearchHref: homeSearchHref,
    selectHomeCoupons: selectHomeCoupons,
    selectHomeCards: selectHomeCards,
    cardMetadata: cardMetadata,
    withBase: withBase,
  };
})(window);
