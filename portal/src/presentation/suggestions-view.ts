import type { SuggestionGroup, SuggestionItem, SuggestionKind } from "../contracts/suggestions";
import { RADIUS_STEPS_METERS } from "../services/suggestion-service";
import type { CatalogCardView } from "../services/v2-catalog-service";
import { escapeHtml } from "./escape";
import { withBase } from "./site-path";

// Card renderer - subset of window.TURISMO_V2_CARDS from v2-cards.js.
export type CardRenderer = {
  renderCard: (view: CatalogCardView) => string;
  bind: (scope: Document) => void;
};

// Group copy - heading, directory link, and the lead used for similar and general groups.
const GROUPS: Record<SuggestionKind, { title: string; href: string; similar: string; general: string }> = {
  stay: {
    title: "Dónde dormir",
    href: "/alojamientos/",
    similar: "Alojamientos parecidos a este.",
    general: "Alojamientos en Epuyén.",
  },
  food: {
    title: "Dónde comer",
    href: "/gastronomia/",
    similar: "Lugares para comer parecidos a este.",
    general: "Lugares para comer en Epuyén.",
  },
  activity: {
    title: "Qué hacer",
    href: "/actividades/",
    similar: "Actividades parecidas.",
    general: "Actividades para recorrer Epuyén.",
  },
};

// Outlined icons - pin for distance and check for shared traits.
const PIN_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z"/><circle cx="12" cy="11" r="2"/></svg>';
const CHECK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 9.5 17 19 7.5"/></svg>';

// Distance copy - meters rounded to 50, kilometers with one decimal.
export function distanceLabel(meters: number): string {
  if (meters < 50) return "A menos de 50 m";
  const rounded = Math.round(meters / 50) * 50;
  return `A ${rounded < 1000 ? `${rounded} m` : kilometers(meters)}`;
}

function kilometers(meters: number): string {
  return `${String(Math.round(meters / 100) / 10).replace(".", ",")} km`;
}

// Nearby lead - base radius when it is enough, otherwise the reach of the farthest card.
function nearbyLead(group: SuggestionGroup): string {
  const note = "Distancias aproximadas en línea recta.";
  const base = RADIUS_STEPS_METERS[0];
  if (group.radiusMeters === base) return `A menos de ${base} m de este lugar. ${note}`;
  const farthest = Math.max(...group.items.map((item) => item.distanceMeters ?? 0));
  return `Lo más cercano a este lugar, hasta ${distanceLabel(farthest).replace(/^A /, "")}. ${note}`;
}

// Suggestions area - one section per group at the bottom of the microsite.
export function suggestionsHtml(groups: SuggestionGroup[], pathname: string, renderer?: CardRenderer | null): string {
  if (!groups.length) return "";
  return `<div class="suggestions" data-suggestions>${groups.map((group) => groupHtml(group, pathname, renderer)).join("")}</div>`;
}

function groupHtml(group: SuggestionGroup, pathname: string, renderer?: CardRenderer | null): string {
  const copy = GROUPS[group.kind];
  const headingId = `suggestions-${group.kind}`;
  const lead = group.basis === "nearby" ? nearbyLead(group) : group.basis === "similar" ? copy.similar : copy.general;
  const demoPhotos = group.items.some((item) => item.card.photos.some((photo) => photo.includes("/media/gastronomia/")));
  const credit = demoPhotos
    ? `<p class="suggestions__credit">Las fotos de comida son de demostración. <a href="${escapeHtml(withBase("/media/gastronomia/creditos.html", pathname))}">Créditos y licencias</a>.</p>`
    : "";
  return `<section class="suggestions__group" data-suggestion-group="${group.kind}" data-basis="${group.basis}" aria-labelledby="${headingId}">
    <div class="suggestions__head">
      <h2 id="${headingId}">${copy.title}</h2>
      <a class="suggestions__all" href="${escapeHtml(withBase(copy.href, pathname))}" aria-label="Ver todo: ${copy.title}">Ver todo</a>
    </div>
    <p class="suggestions__lead">${lead}</p>
    <div class="suggestions__grid${group.basis === "general" ? "" : " suggestions__grid--reasons"}">${group.items.map((item) => itemHtml(group, item, pathname, renderer)).join("")}</div>
    ${credit}
  </section>`;
}

// Suggestion item - reason line above the V2 card, or a plain link card as fallback.
function itemHtml(group: SuggestionGroup, item: SuggestionItem, pathname: string, renderer?: CardRenderer | null): string {
  const card = cardForGroup(group, item.card, pathname);
  const body = renderer ? renderer.renderCard(card) : fallbackCard(card);
  return `<div class="suggestions__item">${reasonHtml(group, item)}${body}</div>`;
}

function reasonHtml(group: SuggestionGroup, item: SuggestionItem): string {
  if (group.basis === "nearby" && item.distanceMeters !== null) {
    return `<p class="suggestions__reason">${PIN_ICON}<span>${distanceLabel(item.distanceMeters)}</span></p>`;
  }
  if (group.basis === "similar" && item.shared.length) {
    return `<p class="suggestions__reason">${CHECK_ICON}<span>En común: ${escapeHtml(item.shared.join(" · "))}</span></p>`;
  }
  return group.basis === "similar" ? `<p class="suggestions__reason" aria-hidden="true"></p>` : "";
}

function cardForGroup(group: SuggestionGroup, card: CatalogCardView, pathname: string): CatalogCardView {
  return {
    ...card,
    photos: card.photos.map((photo) => withBase(photo, pathname)),
    listingHref: withBase(card.listingHref, pathname),
    actionHref: withBase(card.actionHref, pathname),
    priceLabel: group.kind === "activity" ? card.note : card.priceLabel,
  };
}

function fallbackCard(card: CatalogCardView): string {
  const photo = card.photos[0] ? `<img src="${escapeHtml(card.photos[0])}" alt="" loading="lazy">` : "";
  return `<a class="suggestions__fallback" href="${escapeHtml(card.listingHref)}">${photo}<strong>${escapeHtml(card.title)}</strong><span>${escapeHtml(card.priceLabel)}</span></a>`;
}
