// Guides bridge - search, filters, unpublish overlay, and published cards opening the listing.
(function () {
  window.TURISMO_PORTAL_DIRECTORY = true;
  const section = document.getElementById("guias-listado");
  if (!section) return;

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

  const box = document.createElement("div");
  box.className = "directorio__portal-filters";
  box.innerHTML =
    '<label>Buscar guía <input type="search" data-guide-search placeholder="Nombre, zona o texto"></label>' +
    '<label>Zona <input type="search" data-guide-zone placeholder="Zona"></label>' +
    '<label><input type="checkbox" data-guide-wifi> Wifi</label>';
  section.parentNode.insertBefore(box, section);

  fetch("/data/listings-index.json")
    .then((res) => (res.ok ? res.json() : { items: [] }))
    .then((index) => {
      const guides = overlayLocalState((index.items || []).filter((item) => item.rubro === "guide"));
      const cards = Array.from(document.querySelectorAll("#guias-listado .actividades-cards__card"));
      const apply = () => wireCards(cards, guides);
      apply();
      box.addEventListener("input", apply);
      box.addEventListener("change", apply);
    })
    .catch(() => {});

  function overlayLocalState(items) {
    try {
      const raw = localStorage.getItem("turismo-epuyen-portal-state-v2");
      if (!raw) return items;
      const state = JSON.parse(raw);
      return items.map((item) => {
        const provider = (state.providers || []).find(
          (row) => row.rubro === "guide" && (row.legacyId === item.legacyId || row.slug === item.slug),
        );
        if (!provider) return item;
        const listing = (state.listings || []).find((row) => row.providerId === provider.id) || {};
        const published = provider.publishStatus === "published" && provider.status === "active";
        return {
          ...item,
          published,
          slug: provider.slug,
          title: listing.title || item.title,
          description: listing.description || item.description,
          zone: listing.zone || item.zone,
          amenityIds: listing.amenityIds || item.amenityIds,
          listingHref: published ? item.listingHref || listingHrefFor(provider.slug) : null,
        };
      });
    } catch {
      return items;
    }
  }

  function wireCards(cards, guides) {
    const needle = (document.querySelector("[data-guide-search]")?.value || "").trim().toLowerCase();
    const zone = (document.querySelector("[data-guide-zone]")?.value || "").trim().toLowerCase();
    const wifi = document.querySelector("[data-guide-wifi]")?.checked;
    cards.forEach((card) => {
      const title = card.querySelector(".actividades-cards__title")?.textContent?.trim();
      const match = guides.find((item) => item.title === title);
      let hide = false;
      if (needle) {
        const hay = [title, match?.description, match?.zone, card.textContent].join(" ").toLowerCase();
        if (!hay.includes(needle)) hide = true;
      }
      if (zone && !(match?.zone || "").toLowerCase().includes(zone)) hide = true;
      if (wifi && !(match?.amenityIds || []).includes("wifi")) hide = true;
      card.style.display = hide ? "none" : "";
      card.classList.toggle("is-published", Boolean(match?.published && match?.listingHref));
      if (match?.published && match.listingHref) {
        card.style.cursor = "pointer";
        card.onclick = () => {
          location.href = match.listingHref;
        };
      } else {
        card.style.cursor = "";
        card.onclick = null;
      }
    });
  }
})();
