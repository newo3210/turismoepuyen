// Live directory index - published listing cards from Supabase when configured.
(function () {
  function config() {
    return window.__TURISMO_CONFIG__ || {};
  }

  function basePath() {
    return String(config().basePath || "").replace(/\/$/, "");
  }

  async function rest(table, query) {
    const cfg = config();
    const response = await fetch(cfg.supabaseUrl + "/rest/v1/" + table + "?" + query, {
      headers: {
        apikey: cfg.supabaseAnonKey,
        Authorization: "Bearer " + cfg.supabaseAnonKey,
      },
    });
    if (!response.ok) throw new Error("No se pudo leer el directorio");
    return response.json();
  }

  window.TURISMO_LOAD_INDEX = async function () {
    const cfg = config();
    if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) {
      const response = await fetch(basePath() + "/data/listings-index.json");
      return response.ok ? response.json() : { items: [] };
    }
    const [providers, listings, photos, beds, dates, ranks] = await Promise.all([
      rest("providers", "select=id,slug,rubro,legacy_id,status,publish_status"),
      rest("listings", "select=*"),
      rest("listing_photos", "select=listing_id,path,kind,hero_rank"),
      rest("listing_beds", "select=listing_id,quantity"),
      rest("stay_unavailable_dates", "select=listing_id,date"),
      fetch(cfg.supabaseUrl + "/rest/v1/rpc/directory_rank_scores", {
        method: "POST",
        headers: {
          apikey: cfg.supabaseAnonKey,
          Authorization: "Bearer " + cfg.supabaseAnonKey,
          "Content-Type": "application/json",
        },
        body: "{}",
      }).then(function (response) { return response.ok ? response.json() : []; }).catch(function () { return []; }),
    ]);
    const rankBySlug = {};
    (ranks || []).forEach(function (row) { rankBySlug[row.slug] = Number(row.rank_score) || 0; });
    const items = providers.map(function (provider) {
      const listing = listings.find(function (row) { return row.provider_id === provider.id; }) || {};
      const published = provider.publish_status === "published" && provider.status === "active" && listing.publish_status === "published";
      const hero = photos
        .filter(function (row) { return row.listing_id === listing.id && row.kind === "hero"; })
        .sort(function (a, b) { return (a.hero_rank || 99) - (b.hero_rank || 99); })[0];
      const bedCount = beds
        .filter(function (row) { return row.listing_id === listing.id; })
        .reduce(function (sum, row) { return sum + (row.quantity || 0); }, 0);
      return {
        legacyId: provider.legacy_id || provider.slug,
        slug: provider.slug,
        rubro: provider.rubro,
        published: published,
        title: listing.title || "",
        zone: listing.zone || "",
        description: listing.description || "",
        price: listing.approximate_price_text || "",
        maxGuests: listing.max_guests,
        propertyType: listing.property_type,
        placeType: listing.place_type,
        bedroomCount: listing.bedroom_count,
        bathroomCount: listing.bathroom_count,
        bedCount: bedCount,
        pets: Boolean(listing.pets),
        familyOk: Boolean(listing.family_ok),
        freeCancellation: Boolean(listing.free_cancellation),
        selfCheckin: Boolean(listing.self_checkin),
        hostLanguages: listing.host_languages || [],
        locationHighlights: listing.location_highlights || [],
        amenityIds: listing.amenity_ids || [],
        offeringIds: listing.offering_ids || [],
        categories: listing.categories || [],
        unavailableDates: dates.filter(function (row) { return row.listing_id === listing.id; }).map(function (row) { return row.date; }),
        heroPhoto: hero ? hero.path : null,
        listingHref: published ? basePath() + "/prestadores/" + provider.slug + "/" : null,
        rankScore: rankBySlug[provider.slug] || 0,
      };
    });
    return { items: items, live: true };
  };
})();
