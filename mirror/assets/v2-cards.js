// V2 category cards - stay, food, and activity markup plus photo carousel controls.
(function (root) {
  // Fact icons - outlined marks for capacity, amenities, and place.
  const ICONS = {
    guests:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M4 19c.6-3 2.4-4.5 5-4.5S13.4 16 14 19"/><circle cx="16.5" cy="9" r="2.2"/><path d="M16 14.6c2 .3 3.4 1.5 4 4.4"/></svg>',
    beds:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18V8.5A1.5 1.5 0 0 1 5.5 7H10v6"/><path d="M4 13h16v5"/><path d="M20 18v-4.5A2.5 2.5 0 0 0 17.5 11H10"/></svg>',
    place:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z"/><circle cx="12" cy="11" r="2"/></svg>',
    amenity:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 9.5 17 19 7.5"/></svg>',
  };

  // Card markup - one article per listing. The whole card opens the listing.
  function renderCard(view, options) {
    const opts = options || {};
    const extraClass = opts.extraClass ? " " + opts.extraClass : "";
    const titleClass = opts.titleClass ? " " + opts.titleClass : "";
    if (view.variant === "food") return foodCard(view, extraClass, titleClass);
    if (view.variant === "activity") return activityCard(view, extraClass, titleClass);
    return stayCard(view, extraClass, titleClass);
  }

  // Card identity - category, listing id, and the destination used by the whole card.
  function cardAttrs(view) {
    return (
      '" data-category="' +
      escapeHtml(view.category) +
      '" data-id="' +
      escapeHtml(view.id) +
      '" data-card-href="' +
      escapeHtml(view.listingHref) +
      '" tabindex="0" role="link'
    );
  }

  function stayCard(view, extraClass, titleClass) {
    return (
      '<article class="v2-stay' +
      extraClass +
      cardAttrs(view) +
      '">' +
      photoBlock(view, "v2-stay__media") +
      '<div class="v2-stay__body">' +
      '<h3 class="v2-stay__title' +
      titleClass +
      '"><a href="' +
      escapeHtml(view.listingHref) +
      '">' +
      escapeHtml(view.title) +
      "</a></h3>" +
      factRow(view.facts) +
      '<div class="v2-stay__foot">' +
      '<p class="v2-stay__price">' +
      escapeHtml(view.priceLabel) +
      "</p>" +
      "</div></div></article>"
    );
  }

  function foodCard(view, extraClass, titleClass) {
    return (
      '<article class="v2-food' +
      extraClass +
      cardAttrs(view) +
      '">' +
      '<div class="v2-food__banner">' +
      photoBlock(view, "v2-food__media") +
      (view.statusLabel ? '<span class="v2-food__status">' + escapeHtml(view.statusLabel) + "</span>" : "") +
      '<span class="v2-food__logo" aria-hidden="true">' +
      escapeHtml(view.initials) +
      "</span></div>" +
      '<div class="v2-food__body">' +
      '<h3 class="v2-food__title' +
      titleClass +
      '"><a href="' +
      escapeHtml(view.listingHref) +
      '">' +
      escapeHtml(view.title) +
      "</a></h3>" +
      '<p class="v2-food__meta">' +
      escapeHtml(view.priceLabel) +
      (view.pills.length ? " · " + escapeHtml(view.pills[0]) : "") +
      "</p>" +
      pillRow(view.pills) +
      (view.note
        ? '<p class="v2-food__note"><strong>Sobre el local</strong> ' + escapeHtml(view.note) + "</p>"
        : "") +
      "</div></article>"
    );
  }

  function activityCard(view, extraClass, titleClass) {
    const photo = view.photos[0]
      ? '<img src="' + escapeHtml(view.photos[0]) + '" alt="' + escapeHtml(view.title) + '">'
      : "";
    return (
      '<article class="v2-activity' +
      extraClass +
      cardAttrs(view) +
      '">' +
      '<div class="v2-activity__photo">' +
      photo +
      "</div>" +
      (view.badge ? '<span class="v2-activity__badge">' + escapeHtml(view.badge) + "</span>" : "") +
      '<div class="v2-activity__body">' +
      '<h3 class="v2-activity__title' +
      titleClass +
      '"><a href="' +
      escapeHtml(view.listingHref) +
      '">' +
      escapeHtml(view.title) +
      "</a></h3>" +
      factRow(view.facts) +
      '<div class="v2-activity__foot">' +
      '<p class="v2-activity__price">' +
      escapeHtml(view.priceLabel) +
      "</p>" +
      "</div></div></article>"
    );
  }

  // Photo carousel - dots change the image and do not follow the listing link.
  function photoBlock(view, className) {
    const photos = view.photos || [];
    const slides = photos
      .map(
        (src, index) =>
          '<img src="' +
          escapeHtml(src) +
          '" alt="' +
          escapeHtml(view.title) +
          '"' +
          (index ? " hidden" : "") +
          ">",
      )
      .join("");
    const dots =
      photos.length > 1
        ? '<div class="v2-card-dots" data-stop="1">' +
          photos
            .map(
              (_, index) =>
                '<button type="button" class="v2-card-dot' +
                (index ? "" : " is-active") +
                '" data-card-dot="' +
                index +
                '" aria-label="Foto ' +
                (index + 1) +
                '"></button>',
            )
            .join("") +
          "</div>"
        : "";
    return (
      '<div class="' +
      className +
      '">' +
      (view.badge && className.indexOf("stay") !== -1
        ? '<span class="v2-stay__badge">' + escapeHtml(view.badge) + "</span>"
        : "") +
      slides +
      dots +
      "</div>"
    );
  }

  function factRow(facts) {
    if (!facts || !facts.length) return "";
    return (
      '<ul class="v2-card-facts">' +
      facts
        .map((fact) => {
          const icon = /huésped/.test(fact) ? ICONS.guests : /dorm/.test(fact) ? ICONS.beds : /lago|vista|bosque|céntrico|epuyén/i.test(fact) ? ICONS.place : ICONS.amenity;
          return "<li>" + icon + "<span>" + escapeHtml(fact) + "</span></li>";
        })
        .join("") +
      "</ul>"
    );
  }

  function pillRow(pills) {
    if (!pills || !pills.length) return "";
    return (
      '<ul class="v2-food__pills">' +
      pills.map((pill) => "<li>" + escapeHtml(pill) + "</li>").join("") +
      "</ul>"
    );
  }

  // Card binding - carousel dots stay on the card; any other card click opens the listing.
  function bind(scope) {
    const rootNode = scope || document;
    if (rootNode.documentElement && rootNode.documentElement.dataset.v2CardsBound) return;
    if (rootNode === document && document.documentElement.dataset.v2CardsBound) return;
    document.documentElement.dataset.v2CardsBound = "1";
    document.addEventListener("click", (event) => {
      const dot = event.target.closest("[data-card-dot]");
      if (dot) {
        event.preventDefault();
        event.stopPropagation();
        const media = dot.closest(".v2-stay__media, .v2-food__media");
        if (!media) return;
        const index = Number(dot.getAttribute("data-card-dot"));
        media.querySelectorAll("img").forEach((img, imgIndex) => {
          img.hidden = imgIndex !== index;
        });
        media.querySelectorAll("[data-card-dot]").forEach((button) => {
          button.classList.toggle("is-active", button === dot);
        });
        return;
      }
      if (event.target.closest("a, button, [data-stop]")) return;
      const card = event.target.closest("[data-card-href]");
      if (!card) return;
      const href = card.getAttribute("data-card-href");
      if (href) location.href = href;
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const card = event.target.closest("[data-card-href]");
      if (!card || event.target !== card) return;
      event.preventDefault();
      const href = card.getAttribute("data-card-href");
      if (href) location.href = href;
    });
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  root.TURISMO_V2_CARDS = {
    renderCard: renderCard,
    bind: bind,
  };
})(window);
