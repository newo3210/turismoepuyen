import { HOST_LANGUAGES, PROPERTY_TYPES } from "../catalog/listing-taxonomy";
import { catalogIconSvg } from "./catalog-icons";
import { escapeHtml } from "./escape";
import { appHref } from "./portal-config";

// Catalog chip - grouped amenity, offering, or highlight shown on the listing.
export type ListingCatalogItem = {
  id: string;
  label: string;
  iconKey: string;
};

// Catalog group - heading plus selected items.
export type ListingCatalogGroup = {
  group: string;
  items: ListingCatalogItem[];
};

// Photo row - hero, banner, or sector image from the listing store.
export type ListingPhotoView = {
  path: string;
  kind: "hero" | "banner" | "sector";
  heroRank: number | null;
  promoText: string | null;
};

// Sector tour - named photo space with optional bed note.
export type ListingSectorView = {
  id: string;
  label: string;
  bedNote: string | null;
  photos: Array<{ path: string }>;
};

// Public listing payload - fields the shared microsite template needs.
export type ListingViewModel = {
  title: string;
  description: string;
  hostName: string;
  hostAvatarUrl: string | null;
  hostAvatarPath: string | null;
  approximatePriceText: string;
  contactEmail: string;
  contactPhone: string;
  whatsapp: string;
  lat: number | null;
  lng: number | null;
  zone: string;
  address: string;
  propertyType: string | null;
  placeType: string | null;
  maxGuests: number | null;
  bedroomCount: number | null;
  bathroomCount: number | null;
  pets: boolean;
  familyOk: boolean;
  freeCancellation: boolean;
  selfCheckin: boolean;
  hostLanguages: string[];
  locationHighlights: string[];
  amenityExtras: string[];
  offeringExtras: string[];
  rubro: "stay" | "food" | "service" | "guide";
  amenityGroups: ListingCatalogGroup[];
  offeringGroups: ListingCatalogGroup[];
  highlightGroups: ListingCatalogGroup[];
  photos: ListingPhotoView[];
  sectors: ListingSectorView[];
  beds: Array<{ bedType: string; quantity: number }>;
  coupons: Array<{ id: string; title: string }>;
  unavailableDates: string[];
};

// Paint options - clipped coupon and inquiry confirmation HTML.
export type ListingPaintState = {
  clippedCouponId: string | null;
  confirmation: string;
};

const AMENITY_PREVIEW = 10;

// Hero mosaic source - rank order, banners stay out of the gallery.
export function listingGalleryPhotos(photos: ListingPhotoView[]): ListingPhotoView[] {
  return photos
    .filter((photo) => photo.kind === "hero")
    .sort((a, b) => (a.heroRank ?? 9) - (b.heroRank ?? 9))
    .slice(0, 5);
}

// Public listing markup - marketplace regions with Turismo Epuyén copy and data.
export function buildListingHtml(listing: ListingViewModel, state: ListingPaintState): string {
  const isStay = listing.rubro === "stay";
  const heroes = listingGalleryPhotos(listing.photos);
  const banners = listing.photos.filter((photo) => photo.kind === "banner");
  const amenities = flattenGroups(listing.amenityGroups, listing.amenityExtras);
  const offerings = flattenGroups(listing.offeringGroups, listing.offeringExtras);
  const avatar = listing.hostAvatarUrl || listing.hostAvatarPath || heroes[0]?.path || "";
  const price = listing.approximatePriceText ? listing.approximatePriceText : "Consultar precio";

  return `
    <div class="listing-page">
      ${headerHtml()}
      <main class="listing-shell">
        <div class="listing-title-row">
          <h1>${escapeHtml(listing.title)}</h1>
          <button type="button" class="listing-text-btn" data-share>Compartir</button>
        </div>
        ${galleryHtml(heroes)}
        <div class="listing-layout">
          <div class="listing-main">
            <section class="listing-intro">
              <h2>${escapeHtml(subtitleFor(listing))}</h2>
              <p class="listing-meta">${escapeHtml(metaLine(listing, isStay))}</p>
            </section>
            ${hostStripHtml(listing, avatar)}
            ${highlightsHtml(listing)}
            ${descriptionHtml(listing.description)}
            ${isStay ? sleepHtml(listing) : ""}
            ${amenitySectionHtml(isStay ? "Qué ofrece este lugar" : "Comodidades", amenities, "amenities")}
            ${amenitySectionHtml("Prestaciones", offerings, "offerings")}
            ${tourHtml(listing.sectors)}
            ${bannerHtml(banners)}
            ${isStay ? calendarHtml(listing.unavailableDates) : ""}
            ${locationHtml(listing)}
            ${hostCardHtml(listing, avatar)}
          </div>
          ${railHtml(listing, state, isStay, price)}
        </div>
      </main>
      ${mobileDockHtml(price)}
      ${galleryDialogHtml(heroes, listing.sectors)}
      ${amenitiesDialogHtml(amenities, offerings)}
    </div>`;
}

// Listing header - brand back-link and directory shortcuts.
function headerHtml(): string {
  return `
    <header class="listing-header">
      <a class="listing-brand" href="${appHref("/")}">Turismo Epuyén</a>
      <nav class="listing-header__nav">
        <a href="${appHref("/alojamientos/")}">Alojamientos</a>
        <a href="${appHref("/gastronomia/")}">Gastronomía</a>
        <a href="${appHref("/servicios/")}">Servicios</a>
      </nav>
    </header>`;
}

// Photo mosaic - 1 to 5 hero shots plus the show-all control.
function galleryHtml(heroes: ListingPhotoView[]): string {
  if (!heroes.length) {
    return `<section class="listing-gallery" id="fotos" data-count="0"><div class="listing-gallery__empty">Sin fotos cargadas</div></section>`;
  }
  const figures = heroes
    .map(
      (photo, index) =>
        `<button type="button" class="listing-gallery__shot${index === 0 ? " is-primary" : ""}" data-open-gallery="${index}">
          <img src="${escapeHtml(photo.path)}" alt="">
        </button>`,
    )
    .join("");
  return `
    <section class="listing-gallery" id="fotos" data-count="${heroes.length}">
      ${figures}
      <button type="button" class="listing-gallery__all" data-open-gallery="0">Mostrar todas las fotos</button>
      <div class="listing-gallery__count">1 / ${heroes.length}</div>
    </section>`;
}

// Host strip - avatar and display name under the capacity line.
function hostStripHtml(listing: ListingViewModel, avatar: string): string {
  return `
    <section class="listing-host-strip">
      ${avatar ? `<img class="listing-avatar" src="${escapeHtml(avatar)}" alt="">` : `<span class="listing-avatar listing-avatar--empty"></span>`}
      <div>
        <strong>Anfitrión: ${escapeHtml(listing.hostName)}</strong>
        <p>${escapeHtml(rubroLabel(listing.rubro))} en Epuyén</p>
      </div>
    </section>`;
}

// Highlight rows - location tags and stay rules, without invented review scores.
function highlightsHtml(listing: ListingViewModel): string {
  const rows: Array<{ icon: string; title: string; text: string }> = [];
  for (const group of listing.highlightGroups) {
    for (const item of group.items) {
      rows.push({ icon: item.iconKey, title: item.label, text: "Detalle de ubicación informado en la ficha." });
    }
  }
  if (listing.pets) rows.push({ icon: "pets", title: "Se permiten mascotas", text: "Consultá condiciones con el anfitrión." });
  if (listing.familyOk) rows.push({ icon: "family", title: "Apto para familias", text: "El alojamiento recibe niños y familias." });
  if (listing.selfCheckin) rows.push({ icon: "key", title: "Check-in autónomo", text: "El ingreso no depende de una recepción." });
  if (listing.zone) rows.push({ icon: "central", title: listing.zone, text: listing.address || "Zona informada en la ficha." });
  if (!rows.length) return "";
  return `
    <section class="listing-highlights">
      ${rows
        .slice(0, 4)
        .map(
          (row) => `<article class="listing-highlight">
            <span class="listing-highlight__icon">${catalogIconSvg(row.icon)}</span>
            <div><strong>${escapeHtml(row.title)}</strong><p>${escapeHtml(row.text)}</p></div>
          </article>`,
        )
        .join("")}
    </section>`;
}

// Description block - clamps long copy behind Mostrar más.
function descriptionHtml(description: string): string {
  const text = description.trim() || "Este prestador todavía no cargó una descripción.";
  const long = text.length > 280;
  return `
    <section class="listing-block" id="descripcion">
      <p class="listing-description${long ? " is-clamped" : ""}" data-description>${escapeHtml(text)}</p>
      ${long ? `<button type="button" class="listing-outline-btn" data-expand-description>Mostrar más</button>` : ""}
    </section>`;
}

// Sleeping cards - sector photos first, then bed inventory.
function sleepHtml(listing: ListingViewModel): string {
  const cards = listing.sectors.length
    ? listing.sectors.map((sector) => ({
        title: sector.label,
        note: sector.bedNote || bedsLabel(listing.beds),
        photo: sector.photos[0]?.path || "",
      }))
    : listing.beds.map((bed) => ({
        title: bed.bedType === "sofa" ? "Living" : "Dormitorio",
        note: bedsLabel([bed]),
        photo: "",
      }));
  if (!cards.length) return "";
  return `
    <section class="listing-block">
      <h2>Dónde vas a dormir</h2>
      <div class="listing-sleep">
        ${cards
          .map(
            (card) => `<article class="listing-sleep__card">
              ${card.photo ? `<img src="${escapeHtml(card.photo)}" alt="">` : `<div class="listing-sleep__placeholder"></div>`}
              <strong>${escapeHtml(card.title)}</strong>
              <p>${escapeHtml(card.note)}</p>
            </article>`,
          )
          .join("")}
      </div>
    </section>`;
}

// Amenity grid - icon plus label, preview plus dialog trigger.
function amenitySectionHtml(title: string, items: ListingCatalogItem[], key: string): string {
  if (!items.length) {
    return `<section class="listing-block" id="${key === "amenities" ? "prestaciones" : key}"><h2>${escapeHtml(title)}</h2><p class="listing-muted">Sin datos cargados.</p></section>`;
  }
  const preview = items.slice(0, AMENITY_PREVIEW);
  return `
    <section class="listing-block" id="${key === "amenities" ? "prestaciones" : key}">
      <h2>${escapeHtml(title)}</h2>
      <ul class="listing-amenities">
        ${preview.map((item) => amenityItemHtml(item)).join("")}
      </ul>
      ${items.length > AMENITY_PREVIEW ? `<button type="button" class="listing-outline-btn" data-open-amenities>Mostrar las ${items.length} prestaciones</button>` : ""}
    </section>`;
}

// Amenity row - catalog icon and Spanish label.
function amenityItemHtml(item: ListingCatalogItem): string {
  return `<li>${catalogIconSvg(item.iconKey)}<span>${escapeHtml(item.label)}</span></li>`;
}

// Photo tour - only sectors that already have photos.
function tourHtml(sectors: ListingSectorView[]): string {
  if (!sectors.length) return "";
  return `
    <section class="listing-block" id="recorrido">
      <h2>Recorrido fotográfico</h2>
      <div class="listing-tour-nav">
        ${sectors
          .map(
            (sector) => `<figure>
              <img src="${escapeHtml(sector.photos[0]?.path || "")}" alt="">
              <figcaption>${escapeHtml(sector.label)}</figcaption>
            </figure>`,
          )
          .join("")}
      </div>
      ${sectors
        .map(
          (sector) => `<div class="listing-tour-space">
            <h3>${escapeHtml(sector.label)}</h3>
            ${sector.bedNote ? `<p class="listing-muted">${escapeHtml(sector.bedNote)}</p>` : ""}
            <div class="listing-tour-photos">${sector.photos.map((photo) => `<img src="${escapeHtml(photo.path)}" alt="">`).join("")}</div>
          </div>`,
        )
        .join("")}
    </section>`;
}

// Promo banners - up to the photos saved as banner kind.
function bannerHtml(banners: ListingPhotoView[]): string {
  if (!banners.length) return "";
  return `
    <section class="listing-block">
      <h2>Promociones</h2>
      ${banners
        .map(
          (banner) => `<article class="listing-banner">
            <img src="${escapeHtml(banner.path)}" alt="">
            <p>${escapeHtml(banner.promoText || "Promoción")}</p>
          </article>`,
        )
        .join("")}
    </section>`;
}

// Stay calendar - two months with unavailable nights marked.
function calendarHtml(unavailableDates: string[]): string {
  const start = new Date();
  start.setDate(1);
  const months = [0, 1].map((offset) => monthGrid(start, offset, unavailableDates));
  return `
    <section class="listing-block" id="calendario">
      <h2>Disponibilidad</h2>
      <p class="listing-muted">Elegí llegada y salida. Las noches marcadas no están disponibles. El precio sigue siendo aproximado.</p>
      <div class="listing-calendar">${months.join("")}</div>
    </section>`;
}

// Month grid - Spanish weekday headers and selectable day buttons.
function monthGrid(start: Date, offset: number, unavailableDates: string[]): string {
  const cursor = new Date(start.getFullYear(), start.getMonth() + offset, 1);
  const label = cursor.toLocaleDateString("es-AR", { month: "long", year: "numeric" });
  const firstWeekday = (cursor.getDay() + 6) % 7;
  const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
  const cells = Array.from({ length: firstWeekday }, () => `<span></span>`);
  for (let day = 1; day <= daysInMonth; day += 1) {
    const iso = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const blocked = unavailableDates.includes(iso);
    cells.push(
      `<button type="button" class="listing-calendar__day${blocked ? " is-blocked" : ""}" data-day="${iso}" ${blocked ? "disabled" : ""}>${day}</button>`,
    );
  }
  return `<div class="listing-calendar__month"><h3>${escapeHtml(label)}</h3><div class="listing-calendar__week"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span></div><div class="listing-calendar__grid">${cells.join("")}</div></div>`;
}

// Location block - OSM embed when the listing has a pin.
function locationHtml(listing: ListingViewModel): string {
  const place = [listing.zone, listing.address, "Epuyén, Chubut"].filter(Boolean).join(" · ");
  const map =
    listing.lat && listing.lng
      ? `<iframe class="listing-map" title="Mapa de ${escapeHtml(listing.title)}" loading="lazy" src="${escapeHtml(osmEmbed(listing.lat, listing.lng))}"></iframe>
         <p><a href="https://www.openstreetmap.org/?mlat=${listing.lat}&mlon=${listing.lng}" target="_blank" rel="noopener">Abrir mapa</a></p>`
      : `<p class="listing-muted">Este prestador todavía no cargó un pin de mapa.</p>`;
  return `
    <section class="listing-block" id="ubicacion">
      <h2>Dónde vas a estar</h2>
      ${map}
      <p><strong>${escapeHtml(place)}</strong></p>
    </section>`;
}

// Host card - meet-the-host panel at the bottom of the listing.
function hostCardHtml(listing: ListingViewModel, avatar: string): string {
  const languages = listing.hostLanguages.map((id) => labelOf(HOST_LANGUAGES, id)).filter(Boolean).join(", ");
  return `
    <section class="listing-block listing-host-card">
      <h2>Conocé al anfitrión</h2>
      <div class="listing-host-card__body">
        ${avatar ? `<img class="listing-avatar listing-avatar--lg" src="${escapeHtml(avatar)}" alt="">` : ""}
        <div>
          <strong>${escapeHtml(listing.hostName)}</strong>
          <p>${escapeHtml(rubroLabel(listing.rubro))} en Epuyén</p>
          ${languages ? `<p>Idiomas: ${escapeHtml(languages)}</p>` : ""}
        </div>
      </div>
    </section>`;
}

// Inquiry rail - approximate price, coupon clip, and contact form.
function railHtml(listing: ListingViewModel, state: ListingPaintState, isStay: boolean, price: string): string {
  return `
    <aside class="listing-rail" id="consulta">
      <p class="listing-rail__price">${escapeHtml(price)}</p>
      <p class="listing-muted">Precio aproximado. No se cobra online.</p>
      ${listing.coupons
        .map(
          (coupon) =>
            `<button type="button" class="listing-coupon${state.clippedCouponId === coupon.id ? " is-clipped" : ""}" data-clip="${escapeHtml(coupon.id)}">${escapeHtml(coupon.title)} · recortar</button>`,
        )
        .join("")}
      <form data-inquiry>
        <input name="name" placeholder="Nombre" required>
        <input name="email" placeholder="Email" required>
        ${
          isStay
            ? `<div class="listing-rail__dates">
                <label>Llegada<input name="checkIn" type="date" required></label>
                <label>Salida<input name="checkOut" type="date" required></label>
              </div>
              <label>Huéspedes<input name="partySize" type="number" min="1" value="2" required></label>`
            : ""
        }
        <textarea name="message" placeholder="Consulta" required></textarea>
        <button type="submit" class="listing-cta">Enviar consulta</button>
      </form>
      <div data-confirm>${state.confirmation}</div>
      <p class="listing-rail__contact">
        ${listing.whatsapp ? `<a href="https://wa.me/${escapeHtml(listing.whatsapp)}" data-contact-channel="whatsapp">WhatsApp</a>` : ""}
        ${listing.contactPhone ? `<a href="tel:${escapeHtml(listing.contactPhone)}" data-contact-channel="phone">Teléfono</a>` : ""}
        ${listing.contactEmail ? `<a href="mailto:${escapeHtml(listing.contactEmail)}" data-contact-channel="email">Email</a>` : ""}
      </p>
    </aside>`;
}

// Mobile dock - price plus jump to the inquiry form.
function mobileDockHtml(price: string): string {
  return `
    <div class="listing-dock">
      <div><strong>${escapeHtml(price)}</strong><span>Precio aproximado</span></div>
      <a class="listing-cta" href="#consulta">Consultar</a>
    </div>`;
}

// Gallery dialog - all hero and sector photos.
function galleryDialogHtml(heroes: ListingPhotoView[], sectors: ListingSectorView[]): string {
  const shots = [
    ...heroes.map((photo) => photo.path),
    ...sectors.flatMap((sector) => sector.photos.map((photo) => photo.path)),
  ];
  return `
    <dialog class="listing-dialog" data-gallery-dialog>
      <form method="dialog"><button class="listing-text-btn">Cerrar</button></form>
      <h2>Recorrido fotográfico</h2>
      <div class="listing-dialog__photos">${shots.map((path) => `<img src="${escapeHtml(path)}" alt="">`).join("")}</div>
    </dialog>`;
}

// Amenities dialog - full icon list when the preview is truncated.
function amenitiesDialogHtml(amenities: ListingCatalogItem[], offerings: ListingCatalogItem[]): string {
  const items = [...amenities, ...offerings];
  return `
    <dialog class="listing-dialog" data-amenities-dialog>
      <form method="dialog"><button class="listing-text-btn">Cerrar</button></form>
      <h2>Qué ofrece este lugar</h2>
      <ul class="listing-amenities">${items.map((item) => amenityItemHtml(item)).join("")}</ul>
    </dialog>`;
}

// Subtitle - place type, property type, and zone.
function subtitleFor(listing: ListingViewModel): string {
  if (listing.rubro !== "stay") return `${rubroLabel(listing.rubro)} en ${listing.zone || "Epuyén"}`;
  const property = labelOf(PROPERTY_TYPES, listing.propertyType) || "Alojamiento";
  const place = listing.placeType === "private_room" ? "Habitación privada" : `${property} entera`;
  return `${place} en ${listing.zone || "Epuyén"}, Argentina`;
}

// Capacity line - stay facts or address for other rubros.
function metaLine(listing: ListingViewModel, isStay: boolean): string {
  if (!isStay) return [listing.zone, listing.address].filter(Boolean).join(" · ") || "Epuyén";
  const beds = listing.beds.reduce((sum, row) => sum + row.quantity, 0);
  return [
    listing.maxGuests ? `${listing.maxGuests} huéspedes` : "",
    listing.bedroomCount ? `${listing.bedroomCount} dormitorio${listing.bedroomCount === 1 ? "" : "s"}` : "",
    beds ? `${beds} cama${beds === 1 ? "" : "s"}` : "",
    listing.bathroomCount ? `${listing.bathroomCount} baño${listing.bathroomCount === 1 ? "" : "s"}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
}

// Flatten catalog groups and free-text extras into one amenity list.
function flattenGroups(groups: ListingCatalogGroup[], extras: string[]): ListingCatalogItem[] {
  const items = groups.flatMap((group) => group.items);
  extras.forEach((label, index) => {
    items.push({ id: `extra_${index}`, label, iconKey: "views" });
  });
  return items;
}

// Bed label - Spanish quantities for the sleep cards.
function bedsLabel(beds: Array<{ bedType: string; quantity: number }>): string {
  if (!beds.length) return "Camas sin cargar";
  const labels: Record<string, string> = { double: "matrimonial", single: "individual", sofa: "sofá cama" };
  return beds.map((row) => `${row.quantity} ${labels[row.bedType] || row.bedType}`).join(", ");
}

// Rubro label - visitor-facing category name.
function rubroLabel(rubro: ListingViewModel["rubro"]): string {
  return { stay: "Alojamiento", food: "Gastronomía", service: "Servicio", guide: "Guía" }[rubro];
}

// Catalog label lookup - empty string when the id is missing.
function labelOf(rows: ReadonlyArray<{ id: string; label: string }>, id: string | null) {
  return rows.find((row) => row.id === id)?.label ?? "";
}

// OSM embed URL - padded bbox around the listing pin.
function osmEmbed(lat: number, lng: number): string {
  const delta = 0.02;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${lng - delta}%2C${lat - delta}%2C${lng + delta}%2C${lat + delta}&layer=mapnik&marker=${lat}%2C${lng}`;
}
