import type { ContactChannel, PortalState } from "../contracts/types";
import { MemoryPortalRepository } from "../repositories/memory-repository";
import { normalizePortalState } from "../repositories/portal-repository";
import { ContactService } from "../services/contact-service";
import { rankRubro } from "../services/ranking-service";
import { STORAGE_KEY } from "./browser-store";
import { compareRanked, matchGuideItem, resolveDirectoryContact, type RankIndexItem } from "./directory-rank-match";
import { fetchPublicSeed } from "./seed-fetch";
import { currentPathname, withBase } from "./site-path";

const VISITOR_KEY = "turismo-epuyen-visitor-key";

type IndexItem = RankIndexItem;

// Visitor key - stable local id so same-day repeat clicks count once.
function visitorKey(): string {
  const existing = localStorage.getItem(VISITOR_KEY);
  if (existing) return existing;
  const created = `vis_${Math.random().toString(36).slice(2, 10)}`;
  localStorage.setItem(VISITOR_KEY, created);
  return created;
}

// Local snapshot - reuse the portal demo state, or load the public seed.
async function loadState(): Promise<PortalState | null> {
  const cached = localStorage.getItem(STORAGE_KEY);
  if (cached) return normalizePortalState(JSON.parse(cached) as PortalState);
  try {
    const state = normalizePortalState(await fetchPublicSeed());
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return state;
  } catch {
    return null;
  }
}

// Channel from href - only WhatsApp, phone, and email count.
function channelFromHref(href: string): ContactChannel | null {
  if (href.startsWith("https://wa.me/") || href.startsWith("http://wa.me/")) return "whatsapp";
  if (href.startsWith("tel:")) return "phone";
  if (href.startsWith("mailto:")) return "email";
  return null;
}

// Directory reorder - move cards by the shared activity rank.
function reorderDirectory(root: Element, items: IndexItem[], scores: Map<string, number>) {
  const list = root.querySelector("[data-list]");
  if (!list) return;
  const kind = root.getAttribute("data-kind") || "";
  const cards = Array.from(list.querySelectorAll<HTMLElement>(".directorio__card"));
  const ordered = [...cards].sort((a, b) => {
    const left = items.find((item) => item.legacyId === a.getAttribute("data-id") && (!kind || item.rubro === kind));
    const right = items.find((item) => item.legacyId === b.getAttribute("data-id") && (!kind || item.rubro === kind));
    return compareRanked(
      {
        score: scores.get(left?.slug || "") ?? left?.rankScore ?? 0,
        title: left?.title || "",
        slug: left?.slug || "",
      },
      {
        score: scores.get(right?.slug || "") ?? right?.rankScore ?? 0,
        title: right?.title || "",
        slug: right?.slug || "",
      },
    );
  });
  if (ordered.every((card, index) => card === cards[index])) return;
  ordered.forEach((card) => list.appendChild(card));
}

// Guide reorder - keep the paired grid, but place higher activity first.
function reorderGuides(items: IndexItem[], scores: Map<string, number>) {
  const grids = Array.from(document.querySelectorAll("#guias-listado .actividades-cards__grid"));
  const cards = grids.flatMap((grid) => Array.from(grid.querySelectorAll<HTMLElement>(".actividades-cards__card")));
  if (!cards.length) return;
  cards.forEach((card) => {
    const title = card.querySelector(".actividades-cards__title")?.textContent?.trim() || "";
    const match = matchGuideItem(items, { title, legacyId: card.getAttribute("data-id") });
    if (match) card.setAttribute("data-id", match.legacyId);
  });
  const ordered = [...cards].sort((a, b) => {
    const leftTitle = a.querySelector(".actividades-cards__title")?.textContent?.trim() || "";
    const rightTitle = b.querySelector(".actividades-cards__title")?.textContent?.trim() || "";
    const left = matchGuideItem(items, { title: leftTitle, legacyId: a.getAttribute("data-id") });
    const right = matchGuideItem(items, { title: rightTitle, legacyId: b.getAttribute("data-id") });
    return compareRanked(
      {
        score: scores.get(left?.slug || "") ?? left?.rankScore ?? 0,
        title: left?.title || leftTitle,
        slug: left?.slug || "",
      },
      {
        score: scores.get(right?.slug || "") ?? right?.rankScore ?? 0,
        title: right?.title || rightTitle,
        slug: right?.slug || "",
      },
    );
  });
  if (ordered.every((card, index) => card === cards[index])) return;
  ordered.forEach((card, index) => {
    const grid = grids[Math.floor(index / 2)] ?? grids[grids.length - 1];
    grid?.appendChild(card);
  });
}

// Score map - prefer live local activity, otherwise the built index score.
function scoresFrom(state: PortalState | null, items: IndexItem[]): Map<string, number> {
  const scores = new Map<string, number>();
  if (state) {
    for (const rubro of ["stay", "food", "service", "guide"] as const) {
      for (const row of rankRubro(state, rubro)) scores.set(row.slug, row.rankScore);
    }
    return scores;
  }
  for (const item of items) scores.set(item.slug, item.rankScore ?? 0);
  return scores;
}

// Public boot - rank directory cards and record contact clicks.
async function bootDirectoryRank() {
  const indexResponse = await fetch(withBase("/data/listings-index.json", currentPathname()));
  const index = indexResponse.ok ? ((await indexResponse.json()) as { items?: IndexItem[] }) : { items: [] };
  const items = index.items || [];

  let applying = false;
  const apply = async () => {
    if (applying) return;
    applying = true;
    try {
      const state = await loadState();
      const scores = scoresFrom(state, items);
      const nearby = new URLSearchParams(location.search);
      const latParam = nearby.get("lat");
      const lngParam = nearby.get("lng");
      const keepNearbyOrder =
        latParam !== null &&
        latParam !== "" &&
        lngParam !== null &&
        lngParam !== "" &&
        Number.isFinite(Number(latParam)) &&
        Number.isFinite(Number(lngParam));
      document.querySelectorAll("[data-directorio]").forEach((root) => {
        if (root.hasAttribute("data-map-only")) return;
        if (keepNearbyOrder) return;
        reorderDirectory(root, items, scores);
      });
      reorderGuides(items, scores);
    } finally {
      applying = false;
    }
  };

  document.addEventListener("click", (event) => {
    const link = (event.target as Element | null)?.closest("a");
    if (!link) return;
    const channel = channelFromHref(link.getAttribute("href") || "");
    if (!channel) return;
    const card = link.closest(".directorio__card");
    const sheet = link.closest("[data-sheet]");
    const root = link.closest("[data-directorio]");
    const kind = root?.getAttribute("data-kind") || "";
    const match = resolveDirectoryContact(items, {
      kind,
      cardLegacyId: card?.getAttribute("data-id"),
      sheetLegacyId: sheet?.getAttribute("data-id"),
      sheetTitle: sheet?.querySelector("[data-sheet-title]")?.textContent?.trim(),
    });
    if (!match) return;
    void loadState().then(async (state) => {
      if (!state) return;
      const repo = new MemoryPortalRepository(state);
      const contacts = new ContactService(repo);
      await contacts.recordClick({ slug: match.slug, channel, visitorKey: visitorKey() });
      const next = await repo.load();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      await apply();
    });
  });

  await apply();
  document.querySelectorAll("[data-list], #guias-listado").forEach((node) => {
    new MutationObserver(() => {
      void apply();
    }).observe(node, { childList: true, subtree: true });
  });
  window.setTimeout(() => {
    void apply();
  }, 400);
}

if (document.querySelector("[data-directorio], #guias-listado")) {
  void bootDirectoryRank();
}
