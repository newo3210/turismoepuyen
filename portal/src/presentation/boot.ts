import { createPortalApp } from "../app";
import {
  HOST_LANGUAGES,
  LOCATION_HIGHLIGHTS,
  OFFERING_GROUP,
  PLACE_TYPES,
  PROPERTY_TYPES,
  SUGGESTED_PHOTO_SPACES,
  catalogForRubro,
} from "../catalog/listing-taxonomy";
import { compressImageFile } from "./compress";
import { couponTypeLabel, requestedCouponId } from "./coupon-view";
import { escapeHtml } from "./escape";
import {
  clearSession,
  loadBrowserRepository,
  persistRepository,
  readSession,
  resetDemoState,
  saveSession,
} from "./browser-store";
import { catalogIconSvg } from "./catalog-icons";
import { currentPathname, listingSlugFromPath, withBase } from "./site-path";
import { suggestionsHtml, type CardRenderer } from "./suggestions-view";
import {
  clearDemoAuthToken,
  localDemoChangePassword,
  localDemoLogin,
  localDemoSetPassword,
  localDemoSetStatus,
} from "./local-demo-auth";

const page = document.body.getAttribute("data-page") || "";

// Boot - load local demo state, then render the matching portal surface.
async function boot() {
  const repo = persistRepository(await loadBrowserRepository());
  const app = createPortalApp(repo);
  if (page === "portal") await renderPortal(app);
  if (page === "admin") await renderAdmin(app);
  if (page === "listing") await renderListing(app);
}

boot().catch((error) => {
  const root = document.getElementById("app");
  if (root) root.innerHTML = `<p class="portal-error">${escapeHtml(error.message)}</p>`;
});

type App = ReturnType<typeof createPortalApp>;

// Portal screens - login, forced password change, listing editor.
async function renderPortal(app: App) {
  const root = document.getElementById("app");
  if (!root) return;
  const token = readSession();
  if (!token) {
    root.innerHTML = loginForm("Ingresá al portal de prestadores");
    bindLogin(app, async () => renderPortal(app));
    return;
  }
  try {
    const profile = await app.auth.current(token);
    if (profile.role === "admin") {
      location.href = "/admin/";
      return;
    }
    if (profile.mustChangePassword) {
      root.innerHTML = passwordForm();
      bindPassword(app, token, async () => renderPortal(app));
      return;
    }
    await renderEditor(app, token, root);
  } catch {
    clearSession();
    await renderPortal(app);
  }
}

// Admin console - accounts, unpublish, lead export.
async function renderAdmin(app: App) {
  const root = document.getElementById("app");
  if (!root) return;
  const token = readSession();
  if (!token) {
    root.innerHTML = loginForm("Consola de Turismo");
    bindLogin(app, async () => renderAdmin(app));
    return;
  }
  try {
    const profile = await app.auth.current(token);
    if (profile.mustChangePassword) {
      root.innerHTML = passwordForm();
      bindPassword(app, token, async () => renderAdmin(app));
      return;
    }
    if (profile.role !== "admin") {
      root.innerHTML = `<p class="portal-error">Esta pantalla es solo para Turismo.</p>`;
      return;
    }
    const rows = await app.admin.listProviders(token);
    const claims = await app.coupons.listClaimsForActor(token);
    root.innerHTML = `
      <header class="portal-top"><h1>Consola de Turismo</h1>
        <button type="button" data-logout>Salir</button>
        <button type="button" data-reset>Reiniciar demo</button>
      </header>
      <form class="portal-card" data-create>
        <h2>Crear prestador</h2>
        <input name="displayName" placeholder="Nombre" required>
        <input name="email" placeholder="Email" required>
        <select name="rubro"><option value="stay">Alojamiento</option><option value="food">Gastronomía</option><option value="service">Servicio</option><option value="guide">Guía</option></select>
        <input name="temporaryPassword" placeholder="Clave temporal" required>
        <button type="submit">Crear cuenta</button>
      </form>
      <form class="portal-card" data-admin-redeem>
        <h2>Canjear cupón</h2>
        <input name="code" placeholder="Código EPY-…" required>
        <button type="submit">Canjear código</button>
        <p class="portal-error" data-redeem-error></p>
      </form>
      ${claims
        .map(
          (row) =>
            `<p>${escapeHtml(row.code)} · ${escapeHtml(row.email)} · ${row.redeemedAt ? "canjeado" : "pendiente"}</p>`,
        )
        .join("")}
      <table class="portal-table"><thead><tr><th>Nombre</th><th>Rubro</th><th>Cuenta</th><th>Ficha</th><th></th></tr></thead>
      <tbody>${rows
        .map(
          (row) => `<tr>
            <td>${escapeHtml(row.displayName)}<br><small>${escapeHtml(row.email)}</small></td>
            <td>${escapeHtml(row.rubro)}</td>
            <td>${escapeHtml(row.status)}</td>
            <td>${escapeHtml(row.publishStatus)}</td>
            <td>
              <button data-unpublish="${escapeHtml(row.id)}">Despublicar</button>
              <button data-republish="${escapeHtml(row.id)}">Republicar</button>
              ${
                row.status === "disabled"
                  ? `<button data-enable="${escapeHtml(row.id)}">Habilitar</button>`
                  : `<button data-disable="${escapeHtml(row.id)}">Deshabilitar</button>`
              }
              <button data-resetpw="${escapeHtml(row.id)}">Reset clave</button>
            </td>
          </tr>`,
        )
        .join("")}</tbody></table>
      <p><button type="button" data-export>Exportar emails</button></p>
    `;
    root.querySelector("[data-logout]")?.addEventListener("click", async () => {
      await app.auth.signOut(token);
      clearSession();
      clearDemoAuthToken();
      await renderAdmin(app);
    });
    root.querySelector("[data-reset]")?.addEventListener("click", () => {
      resetDemoState();
      location.reload();
    });
    root.querySelector("[data-create]")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.target as HTMLFormElement;
      const data = new FormData(form);
      const created = await app.admin.createProvider(token, {
        displayName: String(data.get("displayName")),
        email: String(data.get("email")),
        rubro: String(data.get("rubro")),
        temporaryPassword: String(data.get("temporaryPassword")),
      });
      try {
        const state = await app.repo.load();
        const profile = state.profiles.find((row) => row.id === created.profileId);
        await localDemoSetPassword(
          created.email,
          String(data.get("temporaryPassword")),
          true,
          profile?.id || created.profileId,
        );
      } catch {
        /* keep going if the local credential sidecar is offline */
      }
      await renderAdmin(app);
    });
    root.querySelector("[data-admin-redeem]")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = new FormData(event.target as HTMLFormElement);
      try {
        await app.coupons.redeem(token, String(data.get("code")));
        await renderAdmin(app);
      } catch (error) {
        const box = root.querySelector("[data-redeem-error]");
        if (box) box.textContent = (error as Error).message;
      }
    });
    root.querySelectorAll("[data-unpublish]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        await app.admin.unpublish(token, (btn as HTMLElement).dataset.unpublish!);
        await renderAdmin(app);
      });
    });
    root.querySelectorAll("[data-republish]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        await app.admin.republish(token, (btn as HTMLElement).dataset.republish!);
        await renderAdmin(app);
      });
    });
    root.querySelectorAll("[data-disable]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const providerId = (btn as HTMLElement).dataset.disable!;
        await app.admin.disableProvider(token, providerId);
        await syncSidecarStatus(app, providerId, "disabled");
        await renderAdmin(app);
      });
    });
    root.querySelectorAll("[data-enable]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const providerId = (btn as HTMLElement).dataset.enable!;
        await app.admin.enableProvider(token, providerId);
        await syncSidecarStatus(app, providerId, "active");
        await renderAdmin(app);
      });
    });
    root.querySelectorAll("[data-resetpw]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const providerId = (btn as HTMLElement).dataset.resetpw!;
        await app.admin.resetPassword(token, providerId, "TempClave1!");
        const state = await app.repo.load();
        const provider = state.providers.find((row) => row.id === providerId);
        const profile = state.profiles.find((row) => row.id === provider?.profileId);
        if (profile) {
          try {
            await localDemoSetPassword(profile.email, "TempClave1!", true, profile.id);
          } catch {
            /* local demo server may be unavailable in file previews */
          }
        }
        alert("Clave temporal: TempClave1!");
      });
    });
    root.querySelector("[data-export]")?.addEventListener("click", async () => {
      const csv = await app.admin.exportLeads(token);
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "leads-turismo.csv";
      link.click();
    });
  } catch {
    clearSession();
    await renderAdmin(app);
  }
}

// Coupon strip - narrower than the home banner; loaded state shows CUPON APLICADO.
function couponStripHtml(
  coupons: Array<{ id: string; title: string }>,
  rubro: string,
  clipped: string | null,
  photoPath: string,
): string {
  if (!coupons.length) return "";
  const typeLabel = couponTypeLabel(rubro);
  const strips = coupons
    .map((coupon) => {
      const loaded = clipped === coupon.id;
      return `<button type="button" class="listing__coupon-strip${loaded ? " is-loaded" : ""}" data-clip="${escapeHtml(coupon.id)}">
        ${photoPath ? `<img src="${escapeHtml(withBase(photoPath, currentPathname()))}" alt="">` : ""}
        <span class="listing__coupon-copy">
          <strong>${escapeHtml(coupon.title)}</strong>
          <span>${escapeHtml(typeLabel)}</span>
          ${loaded ? `<em class="listing__coupon-tag">CUPON APLICADO</em>` : `<span class="listing__coupon-hint">Cargar cupón</span>`}
        </span>
      </button>`;
    })
    .join("");
  return `<div class="listing__coupons">${strips}</div>`;
}

// Public listing - marketplace structure with Epuyén styling.
async function renderListing(app: App) {
  const root = document.getElementById("app");
  if (!root) return;
  const slug = listingSlugFromPath(location.pathname);
  const listing = await app.listings.getPublicBySlug(slug);
  const homeHref = withBase("/", currentPathname());
  if (!listing) {
    root.innerHTML = `<main class="listing"><p>Esta ficha no está disponible.</p><p><a href="${homeHref}">Volver</a></p></main>`;
    return;
  }
  const heroes = listing.photos.filter((photo) => photo.kind === "hero").sort((a, b) => (a.heroRank ?? 9) - (b.heroRank ?? 9));
  const banners = listing.photos.filter((photo) => photo.kind === "banner");
  const isStay = listing.rubro === "stay";
  let clipped: string | null = null;
  const requested = requestedCouponId(location.search);
  if (requested && listing.coupons.some((coupon) => coupon.id === requested)) {
    app.coupons.clip(requested);
    clipped = requested;
  }

  // Suggestions - built once so repaints keep them; a failure never blocks the listing.
  const cards = (window as Window & { TURISMO_V2_CARDS?: CardRenderer }).TURISMO_V2_CARDS;
  const groups = await app.suggestions.forListing(slug).catch(() => []);
  const suggestions = suggestionsHtml(groups, currentPathname(), cards);
  cards?.bind(document);

  const paint = (confirmation = "") => {
    root.innerHTML = `
      <article class="listing">
        <p class="listing__kicker"><a href="${homeHref}">Turismo Epuyén</a></p>
        <h1>${escapeHtml(listing.title)}</h1>
        <p class="listing__meta">${escapeHtml(listing.zone)} ${listing.address ? "· " + escapeHtml(listing.address) : ""}</p>
        <div class="listing__hero">
          ${heroes
            .map(
              (photo, index) =>
                `<figure class="${index === 0 ? "is-primary" : ""}"><img src="${escapeHtml(withBase(photo.path, currentPathname()))}" alt=""></figure>`,
            )
            .join("")}
        </div>
        ${couponStripHtml(listing.coupons, listing.rubro, clipped, heroes[0]?.path || "")}
        <div class="listing__grid">
          <div>
            <section class="listing__host">
              <img class="listing__avatar" src="${escapeHtml(withBase(listing.hostAvatarUrl || listing.hostAvatarPath || heroes[0]?.path || "", currentPathname()))}" alt="">
              <div><strong>${escapeHtml(listing.hostName)}</strong><p>Anfitrión en Epuyén</p></div>
            </section>
            ${
              isStay
                ? `<p>${listing.maxGuests ?? "-"} huéspedes · ${listing.bedroomCount ?? "-"} dorm. · ${bedsLabel(listing.beds)} · ${listing.bathroomCount ?? "-"} baños · ${escapeHtml(labelOf(PROPERTY_TYPES, listing.propertyType))}</p>
                   <p>${stayRulesLabel(listing)}</p>
                   <p>Idiomas: ${listing.hostLanguages.map((id) => labelOf(HOST_LANGUAGES, id)).filter(Boolean).join(", ") || "—"}</p>
                   <p>Destacados: ${listing.locationHighlights.map((id) => labelOf(LOCATION_HIGHLIGHTS, id)).filter(Boolean).join(", ") || "—"}</p>`
                : ""
            }
            <section><h2>Descripción</h2><p>${escapeHtml(listing.description)}</p></section>
            <section><h2>Comodidades</h2>${groupHtml(listing.amenityGroups)}</section>
            <section><h2>Prestaciones</h2>${groupHtml(listing.offeringGroups)}</section>
            <section><h2>Recorrido fotográfico</h2>
              ${
                listing.sectors.length
                  ? listing.sectors
                      .map(
                        (sector) => `<div class="listing__tour"><h3>${escapeHtml(sector.label)}</h3>
                        ${sector.bedNote ? `<p>${escapeHtml(sector.bedNote)}</p>` : ""}
                        <div class="listing__tour-photos">${sector.photos
                          .map((photo) => `<img src="${escapeHtml(withBase(photo.path, currentPathname()))}" alt="">`)
                          .join("")}</div></div>`,
                      )
                      .join("")
                  : "<p>Todavía no hay fotos de ambientes.</p>"
              }
            </section>
            ${banners
              .map(
                (banner) =>
                  `<aside class="listing__banner"><img src="${escapeHtml(withBase(banner.path, currentPathname()))}" alt=""><p>${escapeHtml(banner.promoText || "Promoción")}</p></aside>`,
              )
              .join("")}
            ${
              listing.lat && listing.lng
                ? `<p><a href="https://www.openstreetmap.org/?mlat=${listing.lat}&mlon=${listing.lng}" target="_blank" rel="noopener">Ver mapa</a></p>`
                : ""
            }
          </div>
          <aside class="listing__rail">
            <p class="listing__price">${listing.approximatePriceText ? "Desde " + escapeHtml(listing.approximatePriceText) : "Consultar precio"}</p>
            <p class="listing__note">Precio aproximado. No se cobra online.</p>
            <form data-inquiry>
              <input name="name" placeholder="Nombre" required>
              <input name="email" placeholder="Email" required>
              ${
                isStay
                  ? `<input name="checkIn" type="date" required><input name="checkOut" type="date" required><input name="partySize" type="number" min="1" value="2" required>
                     <p>Noches no disponibles: ${listing.unavailableDates.join(", ") || "ninguna"}</p>`
                  : ""
              }
              <textarea name="message" placeholder="Consulta" required></textarea>
              <button type="submit">Enviar consulta</button>
            </form>
            <div data-confirm>${confirmation}</div>
            <p>${listing.whatsapp ? `<a href="https://wa.me/${escapeHtml(listing.whatsapp)}" data-contact-channel="whatsapp">WhatsApp</a>` : ""}
               ${listing.contactPhone ? ` · <a href="tel:${escapeHtml(listing.contactPhone)}" data-contact-channel="phone">Teléfono</a>` : ""}
               ${listing.contactEmail ? ` · <a href="mailto:${escapeHtml(listing.contactEmail)}" data-contact-channel="email">Email</a>` : ""}</p>
          </aside>
        </div>
        ${suggestions}
      </article>`;
    // Coupon load - clip stores the id and does not consume stock.
    root.querySelectorAll("[data-clip]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = (btn as HTMLElement).dataset.clip!;
        app.coupons.clip(id);
        clipped = id;
        paint();
      });
    });
    root.querySelectorAll("[data-contact-channel]").forEach((link) => {
      link.addEventListener("click", () => {
        const channel = (link as HTMLElement).dataset.contactChannel;
        const visitorKey = localStorage.getItem("turismo-epuyen-visitor-key") || `vis_${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("turismo-epuyen-visitor-key", visitorKey);
        void app.contacts.recordClick({ slug, channel, visitorKey });
      });
    });
    root.querySelector("[data-inquiry]")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.target as HTMLFormElement;
      const data = new FormData(form);
      try {
        const result = await app.inquiries.submit({
          slug,
          name: String(data.get("name")),
          email: String(data.get("email")),
          message: String(data.get("message")),
          checkIn: data.get("checkIn") ? String(data.get("checkIn")) : undefined,
          checkOut: data.get("checkOut") ? String(data.get("checkOut")) : undefined,
          partySize: data.get("partySize") ? Number(data.get("partySize")) : undefined,
          clippedCouponId: clipped ?? undefined,
        });
        const extra = result.couponCode
          ? `<p>Código: <strong>${escapeHtml(result.couponCode)}</strong></p><div class="listing__qr">${result.qrSvg}</div>`
          : "";
        clipped = null;
        paint(`<p>Consulta enviada.</p>${extra}`);
      } catch (error) {
        paint(`<p class="portal-error">${escapeHtml((error as Error).message)}</p>`);
      }
    });
  };
  paint();
}

// Editor - shared chrome; stay-only fields hidden for other rubros.
async function renderEditor(app: App, token: string, root: HTMLElement) {
  const listing = await app.listings.getOwnListing(token);
  const state = await app.repo.load();
  const provider = state.providers.find((row) => row.id === listing.providerId)!;
  const photos = state.photos.filter((row) => row.listingId === listing.id);
  const sectors = state.sectors.filter((row) => row.listingId === listing.id);
  const inquiries = await app.inquiries.listForActor(token);
  const claims = await app.coupons.listClaimsForActor(token);
  const beds = state.beds.filter((row) => row.listingId === listing.id);
  const catalog = catalogForRubro(provider.rubro);
  const stay = provider.rubro === "stay";
  const unpublishedNote = listing.publishStatus !== "published" ? `<p class="portal-hint">La ficha está despublicada. Guardar no la vuelve a publicar; Turismo debe republicarla.</p>` : "";
  root.innerHTML = `
    <header class="portal-top"><h1>Editor de ficha</h1>
      <a href="${withBase(`/prestadores/${escapeHtml(provider.slug)}/`, currentPathname())}" target="_blank">Ver ficha</a>
      <button type="button" data-logout>Salir</button>
    </header>
    ${unpublishedNote}
    <p class="portal-hint">El orden en el directorio público sube si actualizás la ficha, ingresás al portal y recibís consultas o clics de WhatsApp, teléfono o email.</p>
    <form class="portal-card" data-save>
      <label>Título <input name="title" value="${escapeHtml(listing.title)}" required></label>
      <label>Descripción <textarea name="description">${escapeHtml(listing.description)}</textarea></label>
      <label>Anfitrión <input name="hostName" value="${escapeHtml(listing.hostName)}"></label>
      <label>Avatar https <input name="hostAvatarUrl" value="${escapeHtml(listing.hostAvatarUrl || "")}"></label>
      <label>Precio aproximado <input name="approximatePriceText" value="${escapeHtml(listing.approximatePriceText)}"></label>
      <label>Zona <input name="zone" value="${escapeHtml(listing.zone)}"></label>
      <label>Dirección <input name="address" value="${escapeHtml(listing.address)}"></label>
      <label>Email de contacto <input name="contactEmail" value="${escapeHtml(listing.contactEmail)}"></label>
      <label>Teléfono <input name="contactPhone" value="${escapeHtml(listing.contactPhone)}"></label>
      <label>WhatsApp <input name="whatsapp" value="${escapeHtml(listing.whatsapp)}"></label>
      <label>Latitud <input name="lat" type="number" step="any" value="${listing.lat ?? ""}"></label>
      <label>Longitud <input name="lng" type="number" step="any" value="${listing.lng ?? ""}"></label>
      ${
        stay
          ? `<label>Tipo <select name="propertyType">${PROPERTY_TYPES.map((row) => `<option value="${row.id}" ${listing.propertyType === row.id ? "selected" : ""}>${row.label}</option>`).join("")}</select></label>
             <label>Lugar <select name="placeType">${PLACE_TYPES.map((row) => `<option value="${row.id}" ${listing.placeType === row.id ? "selected" : ""}>${row.label}</option>`).join("")}</select></label>
             <label>Huéspedes <input name="maxGuests" type="number" value="${listing.maxGuests ?? 2}"></label>
             <label>Dormitorios <input name="bedroomCount" type="number" value="${listing.bedroomCount ?? 1}"></label>
             <label>Baños <input name="bathroomCount" type="number" value="${listing.bathroomCount ?? 1}"></label>
             <label>Camas matrimoniales <input name="bedsDouble" type="number" min="0" value="${bedQty(beds, "double")}"></label>
             <label>Camas individuales <input name="bedsSingle" type="number" min="0" value="${bedQty(beds, "single")}"></label>
             <label>Sofá cama <input name="bedsSofa" type="number" min="0" value="${bedQty(beds, "sofa")}"></label>
             <fieldset><legend>Reglas</legend>
               <label class="icon-chip">${catalogIconSvg("pets")}<input type="checkbox" name="pets" ${listing.pets ? "checked" : ""}> Acepta mascotas</label>
               <label class="icon-chip">${catalogIconSvg("family")}<input type="checkbox" name="familyOk" ${listing.familyOk ? "checked" : ""}> Apto niños/familias</label>
               <label class="icon-chip">${catalogIconSvg("cancel")}<input type="checkbox" name="freeCancellation" ${listing.freeCancellation ? "checked" : ""}> Cancelación gratuita</label>
               <label class="icon-chip">${catalogIconSvg("key")}<input type="checkbox" name="selfCheckin" ${listing.selfCheckin ? "checked" : ""}> Check-in autónomo</label>
             </fieldset>
             <fieldset><legend>Destacados</legend>${LOCATION_HIGHLIGHTS.map((row) => checkbox("locationHighlights", row.id, row.label, listing.locationHighlights.includes(row.id), row.iconKey)).join("")}</fieldset>`
          : ""
      }
      <fieldset><legend>Idiomas</legend>${HOST_LANGUAGES.map((row) => checkbox("hostLanguages", row.id, row.label, listing.hostLanguages.includes(row.id), row.iconKey)).join("")}</fieldset>
      <fieldset><legend>Comodidades</legend>${picker(catalog.filter((row) => row.kind === "amenity"), listing.amenityIds, "amenityIds")}</fieldset>
      <fieldset><legend>Prestaciones</legend>${picker(OFFERING_GROUP.items.filter((row) => row.rubros.includes(provider.rubro)), listing.offeringIds, "offeringIds")}</fieldset>
      <button type="submit">Guardar ficha</button>
    </form>
    <section class="portal-card">
      <h2>Fotos hero (máx. 5)</h2>
      <input type="file" accept="image/*" data-hero>
      <div class="thumb-row">${photos
        .filter((row) => row.kind === "hero")
        .map(
          (row) =>
            `<figure><img src="${escapeHtml(row.path)}" alt=""><label>Reemplazar <input type="file" accept="image/*" data-replace-hero="${escapeHtml(row.id)}"></label></figure>`,
        )
        .join("")}</div>
    </section>
    <section class="portal-card">
      <h2>Espacios fotográficos (opcionales)</h2>
      ${SUGGESTED_PHOTO_SPACES.map((space) => {
        const existing = sectors.filter((row) => row.sectorType === space.id);
        return `<div><strong>${escapeHtml(space.label)}</strong>
          <input type="file" accept="image/*" data-space="${space.id}" data-label="${escapeHtml(space.label)}">
          ${existing
            .map(
              (sector) =>
                `<p>${escapeHtml(sector.label)}</p>
                 ${
                   space.id === "bedroom"
                     ? `<label>Nota de camas <input data-bed-note="${escapeHtml(sector.id)}" value="${escapeHtml(sector.bedNote || "")}"></label>`
                     : ""
                 }`,
            )
            .join("")}
        </div>`;
      }).join("")}
    </section>
    <section class="portal-card">
      <h2>Banners (máx. 3)</h2>
      <label>Texto promo <input data-banner-text placeholder="Texto de la promoción"></label>
      <input type="file" accept="image/*" data-banner>
      ${photos
        .filter((row) => row.kind === "banner")
        .map((row) => `<p>${escapeHtml(row.promoText || "")}</p>`)
        .join("")}
    </section>
    ${
      stay
        ? `<section class="portal-card"><h2>Calendario</h2>
            <input type="date" data-block-date><button type="button" data-block>Marcar no disponible</button>
            <p>${state.unavailableDates.filter((row) => row.listingId === listing.id).map((row) => row.date).join(", ")}</p></section>`
        : ""
    }
    <section class="portal-card">
      <h2>Cupones</h2>
      <form data-coupon>
        <input name="title" placeholder="Título" required>
        <input name="conditions" placeholder="Condiciones" required>
        <input name="expiresAt" type="date" required>
        <input name="stock" type="number" min="0" value="5" required>
        <button type="submit">Publicar cupón</button>
      </form>
      <form data-redeem>
        <input name="code" placeholder="Código EPY-…" required>
        <button type="submit">Canjear código</button>
      </form>
      ${claims
        .map(
          (row) =>
            `<p>${escapeHtml(row.code)} · ${escapeHtml(row.email)} · ${row.redeemedAt ? "canjeado" : "pendiente"}</p>`,
        )
        .join("")}
    </section>
    <section class="portal-card">
      <h2>Consultas</h2>
      ${inquiries
        .map(
          (row) => `<article><p>${escapeHtml(row.name)} · ${escapeHtml(row.email)} · ${escapeHtml(row.status)}</p>
          <p>${escapeHtml(row.message)}</p>
          ${
            stay && row.status === "pending"
              ? `<button data-confirm="${row.id}">Confirmar</button><button data-decline="${row.id}">Rechazar</button>`
              : ""
          }</article>`,
        )
        .join("")}
    </section>
  `;
  root.querySelector("[data-logout]")?.addEventListener("click", async () => {
    await app.auth.signOut(token);
    clearSession();
    clearDemoAuthToken();
    location.reload();
  });
  root.querySelector("[data-save]")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const data = new FormData(form);
    await app.listings.save(token, listing.providerId, {
      title: String(data.get("title")),
      rubro: provider.rubro,
      description: String(data.get("description") || ""),
      hostName: String(data.get("hostName") || ""),
      hostAvatarUrl: String(data.get("hostAvatarUrl") || "") || null,
      approximatePriceText: String(data.get("approximatePriceText") || ""),
      zone: String(data.get("zone") || ""),
      address: String(data.get("address") || ""),
      contactEmail: String(data.get("contactEmail") || ""),
      contactPhone: String(data.get("contactPhone") || ""),
      whatsapp: String(data.get("whatsapp") || ""),
      lat: data.get("lat") ? Number(data.get("lat")) : null,
      lng: data.get("lng") ? Number(data.get("lng")) : null,
      propertyType: stay ? String(data.get("propertyType")) : undefined,
      placeType: stay ? String(data.get("placeType")) : undefined,
      maxGuests: stay ? Number(data.get("maxGuests")) : undefined,
      bedroomCount: stay ? Number(data.get("bedroomCount")) : undefined,
      bathroomCount: stay ? Number(data.get("bathroomCount")) : undefined,
      beds: stay
        ? [
            { bedType: "double", quantity: Math.max(0, Number(data.get("bedsDouble") || 0)) },
            { bedType: "single", quantity: Math.max(0, Number(data.get("bedsSingle") || 0)) },
            { bedType: "sofa", quantity: Math.max(0, Number(data.get("bedsSofa") || 0)) },
          ]
        : undefined,
      pets: stay ? Boolean(data.get("pets")) : undefined,
      familyOk: stay ? Boolean(data.get("familyOk")) : undefined,
      freeCancellation: stay ? Boolean(data.get("freeCancellation")) : undefined,
      selfCheckin: stay ? Boolean(data.get("selfCheckin")) : undefined,
      hostLanguages: data.getAll("hostLanguages").map(String),
      locationHighlights: stay ? data.getAll("locationHighlights").map(String) : undefined,
      amenityIds: data.getAll("amenityIds").map(String),
      offeringIds: data.getAll("offeringIds").map(String),
    });
    for (const input of Array.from(root.querySelectorAll("[data-bed-note]"))) {
      const el = input as HTMLInputElement;
      await app.listings.updateSectorNote(token, listing.providerId, el.dataset.bedNote!, el.value || null);
    }
    await renderEditor(app, token, root);
  });
  root.querySelector("[data-hero]")?.addEventListener("change", async (event) => {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const path = await compressImageFile(file);
    await app.listings.addPhoto(token, listing.providerId, { kind: "hero", path });
    await renderEditor(app, token, root);
  });
  root.querySelectorAll("[data-replace-hero]").forEach((input) => {
    input.addEventListener("change", async (event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const path = await compressImageFile(file);
      await app.listings.replacePhoto(token, listing.providerId, (input as HTMLElement).dataset.replaceHero!, path);
      await renderEditor(app, token, root);
    });
  });
  root.querySelector("[data-banner]")?.addEventListener("change", async (event) => {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const path = await compressImageFile(file);
    const promoText = (root.querySelector("[data-banner-text]") as HTMLInputElement)?.value || "";
    await app.listings.addPhoto(token, listing.providerId, { kind: "banner", path, promoText });
    await renderEditor(app, token, root);
  });
  root.querySelectorAll("[data-space]").forEach((input) => {
    input.addEventListener("change", async (event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const el = event.target as HTMLInputElement;
      const path = await compressImageFile(file);
      let sector = sectors.find((row) => row.sectorType === el.dataset.space);
      if (!sector) {
        const label =
          el.dataset.space === "bedroom"
            ? `Dormitorio ${sectors.filter((row) => row.sectorType === "bedroom").length + 1}`
            : el.dataset.label || "";
        sector = await app.listings.addSector(token, listing.providerId, {
          sectorType: el.dataset.space,
          label,
        });
      }
      await app.listings.addPhoto(token, listing.providerId, { kind: "sector", path, sectorId: sector.id });
      await renderEditor(app, token, root);
    });
  });
  root.querySelector("[data-block]")?.addEventListener("click", async () => {
    const date = (root.querySelector("[data-block-date]") as HTMLInputElement).value;
    if (date) await app.stays.setUnavailable(token, listing.providerId, [date]);
    await renderEditor(app, token, root);
  });
  root.querySelector("[data-coupon]")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(event.target as HTMLFormElement);
    await app.coupons.upsert(token, listing.providerId, {
      title: String(data.get("title")),
      conditions: String(data.get("conditions")),
      expiresAt: String(data.get("expiresAt")),
      stock: Number(data.get("stock")),
    });
    await renderEditor(app, token, root);
  });
  root.querySelector("[data-redeem]")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(event.target as HTMLFormElement);
    try {
      await app.coupons.redeem(token, String(data.get("code")));
      await renderEditor(app, token, root);
    } catch (error) {
      alert((error as Error).message);
    }
  });
  root.querySelectorAll("[data-confirm]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await app.stays.decide(token, listing.providerId, (btn as HTMLElement).dataset.confirm!, "confirmed");
      await renderEditor(app, token, root);
    });
  });
  root.querySelectorAll("[data-decline]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await app.stays.decide(token, listing.providerId, (btn as HTMLElement).dataset.decline!, "declined");
      await renderEditor(app, token, root);
    });
  });
}

// Sidecar lockout - persist disable/enable so HTTP login rejects the account.
async function syncSidecarStatus(app: App, providerId: string, status: "active" | "disabled") {
  const state = await app.repo.load();
  const provider = state.providers.find((row) => row.id === providerId);
  const profile = state.profiles.find((row) => row.id === provider?.profileId);
  if (!profile) return;
  try {
    await localDemoSetStatus(profile.email, status);
  } catch {
    /* local demo server may be unavailable in file previews */
  }
}

function loginForm(title: string) {
  return `<main class="portal-auth"><h1>${escapeHtml(title)}</h1>
    <p>No hay registro público. Turismo entrega las cuentas.</p>
    <form data-login>
      <input name="email" placeholder="Email" required>
      <input name="password" type="password" placeholder="Clave" required>
      <button type="submit">Ingresar</button>
    </form>
    <p class="portal-hint">Demo local: turismo@local / AdminDemo2026! · prestadores: email del padrón o slug@local / CambioDemo2026!</p>
    <p class="portal-error" data-error></p></main>`;
}

function passwordForm() {
  return `<main class="portal-auth"><h1>Cambiá tu clave</h1>
    <form data-password>
      <input name="current" type="password" placeholder="Clave temporal" required>
      <input name="next" type="password" placeholder="Nueva clave" required>
      <button type="submit">Guardar clave</button>
    </form><p class="portal-error" data-error></p></main>`;
}

function bindLogin(app: App, next: () => Promise<void>) {
  document.querySelector("[data-login]")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(event.target as HTMLFormElement);
    try {
      const email = String(data.get("email"));
      const password = String(data.get("password"));
      const state = await app.repo.load();
      const profile = state.profiles.find((row) => row.email.toLowerCase() === email.toLowerCase());
      if (profile?.status === "disabled") throw new Error("Account disabled");
      let session;
      try {
        const profileId = await localDemoLogin(email, password);
        session = await app.auth.openSession(profileId);
      } catch (error) {
        const message = (error as Error).message || "";
        const offline = /failed to fetch|networkerror|load failed/i.test(message);
        if (offline && profile?.passwordHash) {
          session = await app.auth.signIn(email, password);
        } else {
          throw error;
        }
      }
      saveSession(session.token);
      await next();
    } catch (error) {
      const box = document.querySelector("[data-error]");
      if (box) box.textContent = (error as Error).message;
    }
  });
}

function bindPassword(app: App, token: string, next: () => Promise<void>) {
  document.querySelector("[data-password]")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(event.target as HTMLFormElement);
    try {
      const current = String(data.get("current"));
      const nextPassword = String(data.get("next"));
      const profile = await app.auth.current(token);
      try {
        await localDemoChangePassword(profile.email, current, nextPassword);
        await app.auth.markPasswordChanged(token);
      } catch (error) {
        if (profile.passwordHash) {
          await app.auth.changePassword(token, current, nextPassword);
        } else {
          throw error;
        }
      }
      await next();
    } catch (error) {
      const box = document.querySelector("[data-error]");
      if (box) box.textContent = (error as Error).message;
    }
  });
}

function checkbox(name: string, id: string, label: string, checked: boolean, iconKey = "lang") {
  return `<label class="icon-chip">${catalogIconSvg(iconKey)}<input type="checkbox" name="${name}" value="${id}" ${checked ? "checked" : ""}> ${escapeHtml(label)}</label>`;
}

function picker(items: Array<{ id: string; label: string; iconKey: string; group: string }>, selected: string[], name: string) {
  const groups = new Map<string, typeof items>();
  items.forEach((item) => {
    const bucket = groups.get(item.group) ?? [];
    bucket.push(item);
    groups.set(item.group, bucket);
  });
  return Array.from(groups.entries())
    .map(
      ([group, rows]) =>
        `<h3>${escapeHtml(group)}</h3>${rows
          .map(
            (row) =>
              `<label class="icon-chip" title="${escapeHtml(row.iconKey)}">${catalogIconSvg(row.iconKey)}<input type="checkbox" name="${name}" value="${row.id}" ${selected.includes(row.id) ? "checked" : ""}> ${escapeHtml(row.label)}</label>`,
          )
          .join("")}`,
    )
    .join("");
}

function bedQty(beds: Array<{ bedType: string; quantity: number }>, type: string) {
  return beds.filter((row) => row.bedType === type).reduce((sum, row) => sum + row.quantity, 0);
}

function bedsLabel(beds: Array<{ bedType: string; quantity: number }>) {
  if (!beds.length) return "camas sin cargar";
  const labels: Record<string, string> = { double: "matrimonial", single: "individual", sofa: "sofá cama" };
  return beds.map((row) => `${row.quantity} ${labels[row.bedType] || row.bedType}`).join(", ");
}

function stayRulesLabel(listing: {
  pets: boolean;
  familyOk: boolean;
  freeCancellation: boolean;
  selfCheckin: boolean;
}) {
  const bits = [
    listing.pets ? "Acepta mascotas" : "",
    listing.familyOk ? "Apto niños/familias" : "",
    listing.freeCancellation ? "Cancelación gratuita" : "",
    listing.selfCheckin ? "Check-in autónomo" : "",
  ].filter(Boolean);
  return bits.length ? bits.join(" · ") : "Sin reglas especiales cargadas";
}

function groupHtml(groups: Array<{ group: string; items: Array<{ label: string }> }>) {
  if (!groups.length) return "<p>Sin datos cargados.</p>";
  return groups
    .map((group) => `<h3>${escapeHtml(group.group)}</h3><ul>${group.items.map((item) => `<li>${escapeHtml(item.label)}</li>`).join("")}</ul>`)
    .join("");
}

function labelOf(rows: ReadonlyArray<{ id: string; label: string }>, id: string | null) {
  return rows.find((row) => row.id === id)?.label ?? "";
}
