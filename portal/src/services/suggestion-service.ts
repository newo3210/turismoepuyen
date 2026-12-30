import { ACTIVITIES } from "../catalog/activities";
import { PLACE_TYPES, PROPERTY_TYPES } from "../catalog/listing-taxonomy";
import type { Activity, GeoPoint, MatchReason, SuggestionGroup, SuggestionItem, SuggestionKind } from "../contracts/suggestions";
import type { Listing, PortalState, Provider, Rubro } from "../contracts/types";
import { parseApproximatePrice } from "../lib/dates";
import type { PortalRepository } from "../repositories/portal-repository";
import { rankRubro } from "./ranking-service";
import { cardView, type CatalogCardView } from "./v2-catalog-service";

// Selection limits - cards per group, match reasons per card, and radius steps in meters.
export const SUGGESTIONS_PER_GROUP = 3;
export const RADIUS_STEPS_METERS = [600, 1500, 3000, 5000, 10000, 20000];
const MAX_REASONS = 2;
const EARTH_RADIUS_METERS = 6371000;

// Group order - other rubros first, the current rubro last.
const GROUP_ORDER: Record<Rubro, SuggestionKind[]> = {
  stay: ["food", "activity", "stay"],
  food: ["stay", "activity", "food"],
  guide: ["stay", "food", "activity"],
  service: ["stay", "food", "activity"],
};

// Food families - related categories, normalized without accents.
const FOOD_FAMILIES: Array<MatchReason & { categories: string[] }> = [
  { key: "comidas", label: "Comidas", categories: ["restaurante", "restobar", "regional", "pizzeria", "rotiseria", "parrilla"] },
  { key: "cafe-y-dulces", label: "Café y cosas dulces", categories: ["cafeteria", "confiteria", "pasteleria", "heladeria", "chocolateria"] },
  { key: "bebidas", label: "Bebidas", categories: ["cerveceria", "vinoteca", "restobar"] },
];

// Match reasons - short flag labels and stable keys for tracking.
const NEARBY: MatchReason = { key: "cercania", label: "Cerca" };
const SAME_ZONE: MatchReason = { key: "misma-zona", label: "Misma zona" };
const SIMILAR_PRICE: MatchReason = { key: "precio-similar", label: "Precio similar" };
const FALLBACK_SIMILAR: MatchReason = { key: "mismo-rubro", label: "Otra opción" };
const FALLBACK_GENERAL: MatchReason = { key: "general", label: "En Epuyén" };
const HIGHLIGHT_REASONS: Record<string, MatchReason> = {
  waterfront: { key: "vista-lago", label: "Vista al lago" },
  forest: { key: "bosque", label: "En el bosque" },
  great_views: { key: "vistas", label: "Con vistas" },
  central: { key: "centrico", label: "Céntrico" },
};

// Candidate - anything that can be suggested, measured from the current listing.
type Candidate = {
  card: CatalogCardView;
  distance: number | null;
  sameZone: boolean;
  order: number;
  trait: MatchReason | null;
  detail: string;
  duration: string;
  listing?: Listing;
};

type Entry = { provider: Provider; listing: Listing };

// Suggestion service - reads the portal snapshot and builds groups for one microsite.
export class SuggestionService {
  constructor(private readonly repo: PortalRepository) {}

  async forListing(slug: string): Promise<SuggestionGroup[]> {
    return buildSuggestions(await this.repo.load(), slug);
  }
}

// Straight-line distance - haversine formula in meters.
export function distanceMeters(a: GeoPoint, b: GeoPoint): number {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.min(1, Math.sqrt(h)));
}

// Suggestion builder - one group per kind, skipping groups with no candidates.
export function buildSuggestions(state: PortalState, slug: string, activities: Activity[] = ACTIVITIES): SuggestionGroup[] {
  const entries = publishedEntries(state);
  const current = entries.find((entry) => entry.provider.slug === slug);
  if (!current) return [];
  const origin = pointOf(current.listing);
  const zone = zoneKey(current.listing.zone);

  return GROUP_ORDER[current.provider.rubro]
    .map((kind) => {
      const candidates =
        kind === "activity"
          ? activityCandidates(activities, slug, origin)
          : listingCandidates(state, entries, current, kind, origin, zone);
      if (kind === current.provider.rubro) return similarGroup(kind, current.listing, candidates);
      return origin ? nearbyGroup(kind, candidates) : generalGroup(kind, candidates);
    })
    .filter((group) => group.items.length > 0);
}

// Candidate sources - published listings of one rubro, or the activity catalog.
function publishedEntries(state: PortalState): Entry[] {
  const byProvider = new Map(state.listings.map((listing) => [listing.providerId, listing]));
  return state.providers.flatMap((provider) => {
    const listing = byProvider.get(provider.id);
    const visible =
      provider.status === "active" && provider.publishStatus === "published" && listing?.publishStatus === "published";
    return visible && listing ? [{ provider, listing }] : [];
  });
}

function listingCandidates(
  state: PortalState,
  entries: Entry[],
  current: Entry,
  rubro: "stay" | "food",
  origin: GeoPoint | null,
  zone: string,
): Candidate[] {
  const order = new Map(rankRubro(state, rubro).map((row, index) => [row.providerId, index]));
  return entries
    .filter((entry) => entry.provider.rubro === rubro && entry.provider.id !== current.provider.id)
    .map(({ provider, listing }) => {
      const point = pointOf(listing);
      const categories = listing.categories || [];
      return {
        card: listingCard(state, provider, listing),
        distance: origin && point ? distanceMeters(origin, point) : null,
        sameZone: Boolean(zone) && zoneKey(listing.zone) === zone,
        order: order.get(provider.id) ?? Number.MAX_SAFE_INTEGER,
        trait: rubro === "stay" ? crossStayTrait(listing) : categoryReason(categories[0]),
        detail:
          rubro === "stay"
            ? [labelOf(PROPERTY_TYPES, listing.propertyType), listing.maxGuests ? `${listing.maxGuests} huéspedes` : ""]
                .filter(Boolean)
                .join(" · ")
            : categories.join(" · ") || listing.zone || "",
        duration: "",
        listing,
      };
    });
}

function activityCandidates(activities: Activity[], slug: string, origin: GeoPoint | null): Candidate[] {
  return activities
    .filter((activity) => activity.sameAsSlug !== slug)
    .map((activity, index) => ({
      card: activityCard(activity),
      distance: origin ? Math.min(...activity.points.map((point) => distanceMeters(origin, point))) : null,
      sameZone: false,
      order: index,
      trait: null,
      detail: activity.detail,
      duration: activity.duration || "",
    }));
}

// Cross-rubro stay trait - the most distinctive published preference of the candidate.
function crossStayTrait(listing: Listing): MatchReason | null {
  if (listing.pets) return { key: "pet-friendly", label: "Acepta mascotas" };
  const highlight = (listing.locationHighlights || []).map((id) => HIGHLIGHT_REASONS[id]).find(Boolean);
  if (highlight) return highlight;
  if (listing.familyOk) return { key: "familias", label: "Ideal familias" };
  return categoryReason(labelOf(PROPERTY_TYPES, listing.propertyType) || (listing.categories || [])[0]);
}

function categoryReason(category: string | undefined): MatchReason | null {
  const key = slugKey(category);
  return key ? { key, label: String(category).trim() } : null;
}

// Card adapters - reuse the V2 card view for listings and activities.
function listingCard(state: PortalState, provider: Provider, listing: Listing): CatalogCardView {
  const hero = state.photos
    .filter((photo) => photo.listingId === listing.id && photo.kind === "hero" && photo.path)
    .sort((a, b) => (a.heroRank ?? a.sort ?? 99) - (b.heroRank ?? b.sort ?? 99))[0];
  return cardView({
    slug: provider.slug,
    rubro: provider.rubro,
    published: true,
    title: listing.title || provider.displayName,
    zone: listing.zone,
    description: listing.description,
    price: listing.approximatePriceText,
    maxGuests: listing.maxGuests,
    propertyType: listing.propertyType,
    categories: listing.categories,
    heroPhoto: hero?.path ?? null,
    listingHref: `/prestadores/${provider.slug}/`,
  });
}

function activityCard(activity: Activity): CatalogCardView {
  return {
    variant: "activity",
    category: "actividades",
    id: activity.id,
    title: activity.title,
    badge: activity.category,
    facts: [],
    pills: [],
    photos: activity.photo ? [activity.photo] : [],
    priceLabel: "",
    actionLabel: "Ver actividad",
    actionHref: activity.href,
    listingHref: activity.href,
    rating: "",
    statusLabel: "",
    note: activity.excerpt,
    initials: "",
  };
}

// Group selectors - expanding radius, similarity score, or zone and rank without coordinates.
function nearbyGroup(kind: SuggestionKind, candidates: Candidate[]): SuggestionGroup {
  const located = candidates.filter((row) => row.distance !== null).sort(byDistance);
  const radius =
    RADIUS_STEPS_METERS.find((step) => located.filter((row) => row.distance! <= step).length >= SUGGESTIONS_PER_GROUP) ??
    RADIUS_STEPS_METERS[RADIUS_STEPS_METERS.length - 1];
  return {
    kind,
    basis: "nearby",
    radiusMeters: radius,
    items: located
      .filter((row) => row.distance! <= radius)
      .slice(0, SUGGESTIONS_PER_GROUP)
      .map((row) => toItem(row, row.trait ? [NEARBY, row.trait] : [NEARBY])),
  };
}

function generalGroup(kind: SuggestionKind, candidates: Candidate[]): SuggestionGroup {
  return {
    kind,
    basis: "general",
    radiusMeters: null,
    items: candidates
      .slice()
      .sort((a, b) => Number(b.sameZone) - Number(a.sameZone) || a.order - b.order)
      .slice(0, SUGGESTIONS_PER_GROUP)
      .map((row) => {
        const reasons = [row.sameZone ? SAME_ZONE : null, row.trait].filter((reason): reason is MatchReason => Boolean(reason));
        return toItem(row, reasons.length ? reasons : [FALLBACK_GENERAL]);
      }),
  };
}

function similarGroup(kind: SuggestionKind, current: Listing, candidates: Candidate[]): SuggestionGroup {
  const compare = kind === "stay" ? staySimilarity : foodSimilarity;
  return {
    kind,
    basis: "similar",
    radiusMeters: null,
    items: candidates
      .map((row) => ({ row, ...compare(current, row.listing!) }))
      .sort((a, b) => b.score - a.score || byDistance(a.row, b.row))
      .slice(0, SUGGESTIONS_PER_GROUP)
      .map(({ row, reasons }) => toItem(row, reasons.length ? reasons : [FALLBACK_SIMILAR])),
  };
}

function toItem(row: Candidate, reasons: MatchReason[]): SuggestionItem {
  const shown = reasons.filter((reason, index) => reasons.findIndex((other) => other.key === reason.key) === index).slice(0, MAX_REASONS);
  return {
    card: row.card,
    distanceMeters: row.distance,
    reasons: shown,
    preferenceMatch: shown.map((reason) => reason.key).join(","),
    detail: row.detail,
    duration: row.duration,
  };
}

function byDistance(a: Candidate, b: Candidate): number {
  const left = a.distance ?? Infinity;
  const right = b.distance ?? Infinity;
  return left === right ? a.order - b.order : left - right;
}

// Similarity scoring - weighted matches plus flag reasons in the order they are added.
type Similarity = { score: number; reasons: MatchReason[] };

function scorer() {
  const result: Similarity = { score: 0, reasons: [] };
  const add = (points: number, reason?: MatchReason | null) => {
    result.score += points;
    if (points > 0 && reason) result.reasons.push(reason);
  };
  return { result, add };
}

function staySimilarity(a: Listing, b: Listing): Similarity {
  const { result, add } = scorer();
  if (a.pets && b.pets) add(12, { key: "pet-friendly", label: "También acepta mascotas" });
  const highlights = sharedValues(a.locationHighlights, b.locationHighlights);
  add(12 * overlap(a.locationHighlights, b.locationHighlights));
  for (const [id, reason] of Object.entries(HIGHLIGHT_REASONS)) if (highlights.includes(id)) result.reasons.push(reason);
  if (a.familyOk && b.familyOk) add(6, { key: "familias", label: "Ideal familias" });

  const guests = closeness(a.maxGuests, b.maxGuests);
  add(15 * guests, guests >= 0.8 ? { key: "capacidad-similar", label: "Capacidad similar" } : null);
  const price = closeness(parseApproximatePrice(a.approximatePriceText), parseApproximatePrice(b.approximatePriceText));
  add(15 * price, price >= 0.8 ? SIMILAR_PRICE : null);

  const type = a.propertyType && a.propertyType === b.propertyType ? labelOf(PROPERTY_TYPES, a.propertyType) : "";
  const categories = sharedValues(a.categories, b.categories);
  const sameType = type || categories[0];
  add((type ? 30 : 0) + (categories.length ? 10 + 10 * overlap(a.categories, b.categories) : 0),
    sameType ? { key: "misma-categoria", label: `También ${sameType.toLowerCase()}` } : null);

  if (sameZone(a, b)) add(5, SAME_ZONE);
  if (a.placeType && a.placeType === b.placeType) {
    const label = labelOf(PLACE_TYPES, a.placeType);
    add(8, label ? { key: slugKey(a.placeType), label } : null);
  }
  add(10 * overlap(a.amenityIds, b.amenityIds));
  add(5 * overlap(a.offeringIds, b.offeringIds));
  for (const rule of ["freeCancellation", "selfCheckin"] as const) if (a[rule] && b[rule]) add(2);
  return result;
}

function foodSimilarity(a: Listing, b: Listing): Similarity {
  const { result, add } = scorer();
  const categories = sharedValues(a.categories, b.categories);
  if (categories.length) {
    add(50 + 20 * overlap(a.categories, b.categories));
    categories.forEach((category, index) => {
      const reason = categoryReason(category);
      if (reason) result.reasons.push(index ? reason : { key: reason.key, label: `También ${reason.label.toLowerCase()}` });
    });
  }
  const family = FOOD_FAMILIES.find(
    (row) => inFamily(a.categories, row.categories) && inFamily(b.categories, row.categories),
  );
  if (family) add(25, categories.length ? null : { key: family.key, label: family.label });

  const price = closeness(parseApproximatePrice(a.approximatePriceText), parseApproximatePrice(b.approximatePriceText));
  add(10 * price, price >= 0.8 ? SIMILAR_PRICE : null);
  if (sameZone(a, b)) add(8, SAME_ZONE);
  add(4 * overlap(a.amenityIds, b.amenityIds));
  return result;
}

// Comparison helpers - normalized text, set overlap, and numeric closeness.
function normalize(value: string | null | undefined): string {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function slugKey(value: string | null | undefined): string {
  return normalize(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function zoneKey(zone: string | null | undefined): string {
  const key = normalize(zone)
    .replace(/\(.*$/, "")
    .replace(/^(zona|la|el)\s+/, "")
    .trim();
  if (/^ca\w* urbano$/.test(key)) return "casco urbano";
  if (/^ri\w*onada$/.test(key)) return "rinconada";
  return key;
}

function sameZone(a: Listing, b: Listing): boolean {
  const key = zoneKey(a.zone);
  return Boolean(key) && key === zoneKey(b.zone);
}

function sharedValues(a: string[] | null | undefined, b: string[] | null | undefined): string[] {
  const other = new Set((b || []).map(normalize));
  return (a || []).filter((value) => other.has(normalize(value)));
}

function overlap(a: string[] | null | undefined, b: string[] | null | undefined): number {
  const union = new Set([...(a || []), ...(b || [])].map(normalize)).size;
  return union ? new Set(sharedValues(a, b).map(normalize)).size / union : 0;
}

function closeness(a: number | null | undefined, b: number | null | undefined): number {
  if (!a || !b || a <= 0 || b <= 0) return 0;
  return Math.min(a, b) / Math.max(a, b);
}

function inFamily(categories: string[] | null | undefined, family: string[]): boolean {
  return (categories || []).some((category) => family.includes(normalize(category)));
}

function labelOf(rows: ReadonlyArray<{ id: string; label: string }>, id: string | null | undefined): string {
  return rows.find((row) => row.id === id)?.label || "";
}

function pointOf(listing: Listing): GeoPoint | null {
  const { lat, lng } = listing;
  if (typeof lat !== "number" || typeof lng !== "number" || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat === 0 && lng === 0) return null;
  return { lat, lng };
}
