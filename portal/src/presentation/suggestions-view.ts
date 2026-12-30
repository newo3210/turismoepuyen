import type { SuggestionGroup, SuggestionItem, SuggestionKind } from "../contracts/suggestions";
import { RADIUS_STEPS_METERS } from "../services/suggestion-service";
import { escapeHtml } from "./escape";
import { withBase } from "./site-path";

// Group copy - tab labels, directory link, card action, and lead per selection rule.
const GROUPS: Record<SuggestionKind, { nearby: string; general: string; href: string; action: string; similarLead: string; generalLead: string }> = {
  stay: {
    nearby: "Cerca para dormir",
    general: "Dónde dormir",
    href: "/alojamientos/",
    action: "Ver opción",
    similarLead: "Alojamientos parecidos a este.",
    generalLead: "Alojamientos en Epuyén.",
  },
  food: {
    nearby: "Cerca para comer",
    general: "Dónde comer",
    href: "/gastronomia/",
    action: "Ver lugar",
    similarLead: "Lugares para comer parecidos a este.",
    generalLead: "Lugares para comer en Epuyén.",
  },
  activity: {
    nearby: "Qué hacer",
    general: "Qué hacer",
    href: "/actividades/",
    action: "Ver actividad",
    similarLead: "Actividades parecidas.",
    generalLead: "Actividades para recorrer Epuyén.",
  },
};

// Section copy - title and distance wording depend on the microsite being viewed.
const SECTION_COPY: Record<string, { title: string; from: string }> = {
  stay: { title: "Para combinar con tu estadía", from: "de este alojamiento" },
  food: { title: "Para combinar con tu visita", from: "de este lugar" },
};
const DEFAULT_COPY = { title: "Para completar tu visita", from: "de este lugar" };

// Outlined icons - match reasons, facts, and the link arrow.
const ICONS = {
  pin: '<path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z"/><circle cx="12" cy="11" r="2"/>',
  check: '<path d="M5 12.5 9.5 17 19 7.5"/>',
  star: '<path d="m12 4 2.4 5 5.4.7-4 3.8 1 5.4-4.8-2.7-4.8 2.7 1-5.4-4-3.8 5.4-.7z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
};

function icon(name: keyof typeof ICONS): string {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
}

// Distance and price copy - meters rounded to 50, kilometers with one decimal, pesos as $.
export function distanceLabel(meters: number): string {
  if (meters < 50) return "A menos de 50 m";
  const rounded = Math.round(meters / 50) * 50;
  return `A ${rounded < 1000 ? `${rounded} m` : `${String(Math.round(meters / 100) / 10).replace(".", ",")} km`}`;
}

export function shortPrice(label: string): string {
  return label.replace(/\bARS\s*/i, "$");
}

// Suggestions section - titled block with one tab and one panel per group.
export function suggestionsHtml(groups: SuggestionGroup[], pathname: string, rubro = "", selected?: string): string {
  if (!groups.length) return "";
  const copy = SECTION_COPY[rubro] || DEFAULT_COPY;
  const active = groups.find((group) => group.kind === selected)?.kind ?? groups[0].kind;
  const tabs = groups
    .map((group) => {
      const on = group.kind === active;
      return `<button type="button" role="tab" class="suggestions__tab" id="suggestions-tab-${group.kind}" data-suggestion-tab="${group.kind}" aria-controls="suggestions-${group.kind}" aria-selected="${on}" tabindex="${on ? 0 : -1}">${tabLabel(group)}</button>`;
    })
    .join("");
  return `<section class="suggestions" data-suggestions aria-labelledby="suggestions-title">
    <h2 class="suggestions__title" id="suggestions-title">${copy.title}</h2>
    <div class="suggestions__tabs" role="tablist" aria-labelledby="suggestions-title">${tabs}</div>
    ${groups.map((group) => panelHtml(group, group.kind === active, pathname, copy.from)).join("")}
  </section>`;
}

function tabLabel(group: SuggestionGroup): string {
  if (group.basis === "similar") return "Similares";
  return group.basis === "nearby" ? GROUPS[group.kind].nearby : GROUPS[group.kind].general;
}

// Nearby lead - base radius when it is enough, otherwise the reach of the farthest card.
function nearbyLead(group: SuggestionGroup): string {
  const note = "Distancias aproximadas en línea recta.";
  const base = RADIUS_STEPS_METERS[0];
  if (group.radiusMeters === base) return `A menos de ${base} m de este lugar. ${note}`;
  const farthest = Math.max(...group.items.map((item) => item.distanceMeters ?? 0));
  return `Lo más cercano a este lugar, hasta ${distanceLabel(farthest).replace(/^A /, "")}. ${note}`;
}

// Group panel - lead, link to the full directory, and the row of mini cards.
function panelHtml(group: SuggestionGroup, active: boolean, pathname: string, from: string): string {
  const copy = GROUPS[group.kind];
  const lead = group.basis === "nearby" ? nearbyLead(group) : group.basis === "similar" ? copy.similarLead : copy.generalLead;
  const demoPhotos = group.items.some((item) => item.card.photos.some((photo) => photo.includes("/media/gastronomia/")));
  const credit = demoPhotos
    ? `<p class="suggestions__credit">Las fotos de comida son de demostración. <a href="${escapeHtml(withBase("/media/gastronomia/creditos.html", pathname))}">Créditos y licencias</a>.</p>`
    : "";
  return `<div class="suggestions__group" role="tabpanel" id="suggestions-${group.kind}" aria-labelledby="suggestions-tab-${group.kind}" data-suggestion-group="${group.kind}" data-basis="${group.basis}"${active ? "" : " hidden"}>
    <div class="suggestions__head">
      <p class="suggestions__lead">${lead}</p>
      <a class="suggestions__all" href="${escapeHtml(withBase(copy.href, pathname))}" aria-label="Ver todas: ${copy.general}">Ver todas</a>
    </div>
    <div class="suggestions__row">${group.items.map((item) => miniCard(group, item, pathname, from)).join("")}</div>
    ${credit}
  </div>`;
}

// Mini card - one link holding the match flag, thumbnail, facts, and tracking attributes.
function miniCard(group: SuggestionGroup, item: SuggestionItem, pathname: string, from: string): string {
  const { card } = item;
  const photo = card.photos[0]
    ? `<img src="${escapeHtml(withBase(card.photos[0], pathname))}" alt="" loading="lazy">`
    : `<span class="card-sugerencia__initials" aria-hidden="true">${escapeHtml(card.initials)}</span>`;
  const badge = group.kind === "activity" && card.badge ? `<span class="card-sugerencia__badge">${escapeHtml(card.badge)}</span>` : "";
  const fact = item.duration
    ? `<span class="card-sugerencia__fact" data-duration>${icon("clock")}${escapeHtml(item.duration)}</span>`
    : item.detail
      ? `<span class="card-sugerencia__fact">${group.kind === "activity" ? icon("pin") : ""}<span>${escapeHtml(item.detail)}</span></span>`
      : "";
  const price = group.kind === "stay" ? `<span class="card-sugerencia__price">${escapeHtml(shortPrice(card.priceLabel))}</span>` : "";
  return `<a class="card-sugerencia card-sugerencia--${group.kind}" href="${escapeHtml(withBase(card.listingHref, pathname))}" data-category="${escapeHtml(card.category)}" data-id="${escapeHtml(card.id)}" data-source="cross_sell" data-preference-match="${escapeHtml(item.preferenceMatch)}">
    ${flagHtml(group, item, from)}
    <span class="card-sugerencia__main">
      <span class="card-sugerencia__media">${photo}${badge}</span>
      <span class="card-sugerencia__body">
        <strong class="card-sugerencia__title">${escapeHtml(card.title)}</strong>
        ${fact}
        <span class="card-sugerencia__foot">${price}<span class="card-sugerencia__cta">${GROUPS[group.kind].action}${icon("arrow")}</span></span>
      </span>
    </span>
  </a>`;
}

function flagHtml(group: SuggestionGroup, item: SuggestionItem, from: string): string {
  const mark = group.basis === "nearby" ? "pin" : group.basis === "similar" ? "check" : "star";
  const text = item.reasons
    .map((reason) =>
      reason.key === "cercania" && item.distanceMeters !== null ? `${distanceLabel(item.distanceMeters)} ${from}` : reason.label,
    )
    .join(" · ");
  return `<span class="card-sugerencia__flag" title="${escapeHtml(text)}">${icon(mark)}<span>${escapeHtml(text)}</span></span>`;
}

// Tab behavior - click, arrow keys, Home, and End switch panels and report the selection.
export function bindSuggestions(root: ParentNode, onSelect: (kind: string) => void): void {
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-suggestion-tab]"));
  const panels = Array.from(root.querySelectorAll<HTMLElement>("[data-suggestion-group]"));
  const select = (tab: HTMLButtonElement) => {
    const kind = tab.dataset.suggestionTab || "";
    for (const other of tabs) {
      other.setAttribute("aria-selected", String(other === tab));
      other.tabIndex = other === tab ? 0 : -1;
    }
    for (const panel of panels) panel.hidden = panel.dataset.suggestionGroup !== kind;
    onSelect(kind);
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (event) => {
      const targets: Record<string, number> = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index - 1 + tabs.length) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      if (!Object.prototype.hasOwnProperty.call(targets, event.key)) return;
      event.preventDefault();
      const next = tabs[targets[event.key]];
      select(next);
      next.focus();
    });
  });
}
