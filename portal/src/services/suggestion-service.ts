import { ACTIVITIES } from "../catalog/activities";
import { LOCATION_HIGHLIGHTS, PLACE_TYPES, PROPERTY_TYPES } from "../catalog/listing-taxonomy";
import type { Activity, GeoPoint, SuggestionGroup, SuggestionKind } from "../contracts/suggestions";
import type { Listing, PortalState, Provider, Rubro } from "../contracts/types";
import { parseApproximatePrice } from "../lib/dates";
import type { PortalRepository } from "../repositories/portal-repository";
import { rankRubro } from "./ranking-service";
import { cardView, type CatalogCardView } from "./v2-catalog-service";

// Selection limits - cards per group, shared traits per card, and radius steps in meters.
export const SUGGESTIONS_PER_GROUP = 3;
export const RADIUS_STEPS_METERS = [600, 1500, 3000, 5000, 10000, 20000];
const MAX_SHARED_TRAITS = 2;
const EARTH_RADIUS_METERS = 6371000;

// Group order - other rubros first, the current rubro last.
const GROUP_ORDER: Record<Rubro, SuggestionKind[]> = {
  stay: ["food", "activity", "stay"],
  food: ["stay", "activity", "food"],
  guide: ["stay", "food", "activity"],
  service: ["stay", "food", "activity"],
};

// Food families - related categories, normalized without accents.
const FOOD_FAMILIES: Array<{ label: string; categories: string[] }> = [
  { label: "Comidas", categories: ["restaurante", "restobar", "regional", "pizzeria", "rotiseria", "parrilla"] },
  { label: "Café y cosas dulces", categories: ["cafeteria", "confiteria", "pasteleria", "heladeria", "chocolateria"] },
  { label: "Bebidas", categories: ["cerveceria", "vinoteca", "restobar"] },
];

// Candidate - anything that can be suggested, measured from the current listing.
type Candidate = {
  card: CatalogCardView;
  distance: number | null;
  sameZone: boolean;
  order: number;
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
      return {
        card: listingCard(state, provider, listing),
        distance: origin && point ? distanceMeters(origin, point) : null,
        sameZone: Boolean(zone) && zoneKey(listing.zone) === zone,
        order: order.get(provider.id) ?? Number.MAX_SAFE_INTEGER,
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
    }));
}

// Card adapters - reuse the V2 card view for listings and activities.
function listingCard(state: PortalState, provider: Provider, listing: Listing): CatalogCardView {
  const photos = state.photos
    .filter((photo) => photo.listingId === listing.id && photo.kind === "hero" && photo.path)
    .sort((a, b) => (a.heroRank ?? a.sort ?? 99) - (b.heroRank ?? b.sort ?? 99))
    .map((photo) => photo.path);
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
    bedroomCount: listing.bedroomCount,
    amenityIds: listing.amenityIds,
    locationHighlights: listing.locationHighlights,
    categories: listing.categories,
    photos,
    listingHref: `/prestadores/${provider.slug}/`,
  });
}

function activityCard(activity: Activity): CatalogCardView {
  return {
    variant: "activity",
    category: "actividades",
    id: activity.id,
    title: activity.title,
    badge: "",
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
      .map((row) => ({ card: row.card, distanceMeters: row.distance, shared: [] })),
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
      .map((row) => ({ card: row.card, distanceMeters: null, shared: [] })),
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
      .map(({ row, traits }) => ({
        card: row.card,
        distanceMeters: row.distance,
        shared: Array.from(new Set(traits)).slice(0, MAX_SHARED_TRAITS),
      })),
  };
}

function byDistance(a: Candidate, b: Candidate): number {
  const left = a.distance ?? Infinity;
  const right = b.distance ?? Infinity;
  return left === right ? a.order - b.order : left - right;
}

// Similarity scoring - weighted matches plus visitor-facing traits, strongest first.
type Similarity = { score: number; traits: string[] };

function scorer() {
  const result: Similarity = { score: 0, traits: [] };
  const add = (points: number, trait?: string) => {
    result.score += points;
    if (points > 0 && trait) result.traits.push(trait);
  };
  return { result, add };
}

function staySimilarity(a: Listing, b: Listing): Similarity {
  const { result, add } = scorer();
  const type = a.propertyType && a.propertyType === b.propertyType ? labelOf(PROPERTY_TYPES, a.propertyType) : "";
  if (type) add(30, type);
  const categories = sharedValues(a.categories, b.categories);
  if (categories.length) add(10 + 10 * overlap(a.categories, b.categories), type ? undefined : categories[0]);

  const guests = closeness(a.maxGuests, b.maxGuests);
  add(15 * guests, guests >= 0.8 ? "Capacidad similar" : undefined);
  const price = closeness(parseApproximatePrice(a.approximatePriceText), parseApproximatePrice(b.approximatePriceText));
  add(15 * price, price >= 0.8 ? "Precio similar" : undefined);

  const highlights = sharedValues(a.locationHighlights, b.locationHighlights);
  add(10 * overlap(a.locationHighlights, b.locationHighlights), labelOf(LOCATION_HIGHLIGHTS, highlights[0]));
  if (a.pets && b.pets) add(4, "Acepta mascotas");
  if (sameZone(a, b)) add(5, "Misma zona");
  if (a.placeType && a.placeType === b.placeType) add(8, labelOf(PLACE_TYPES, a.placeType));
  add(10 * overlap(a.amenityIds, b.amenityIds));
  add(5 * overlap(a.offeringIds, b.offeringIds));
  for (const rule of ["familyOk", "freeCancellation", "selfCheckin"] as const) if (a[rule] && b[rule]) add(2);
  return result;
}

function foodSimilarity(a: Listing, b: Listing): Similarity {
  const { result, add } = scorer();
  const categories = sharedValues(a.categories, b.categories);
  if (categories.length) {
    add(50 + 20 * overlap(a.categories, b.categories));
    categories.forEach((category) => result.traits.push(category));
  }
  const family = FOOD_FAMILIES.find(
    (row) => inFamily(a.categories, row.categories) && inFamily(b.categories, row.categories),
  );
  if (family) add(25, categories.length ? undefined : family.label);

  const price = closeness(parseApproximatePrice(a.approximatePriceText), parseApproximatePrice(b.approximatePriceText));
  add(10 * price, price >= 0.8 ? "Precio similar" : undefined);
  if (sameZone(a, b)) add(8, "Misma zona");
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
