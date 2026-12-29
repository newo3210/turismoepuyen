import { homeSearchSchema, type CatalogListing, type HomeSearchInput } from "../contracts/v2-catalog";

// Card view input - listing row plus the optional stay, food, and photo fields.
export type CatalogCardInput = CatalogListing & {
  bedroomCount?: number | null;
  amenityIds?: string[] | null;
  locationHighlights?: string[] | null;
  categories?: string[] | null;
  whatsapp?: string | null;
  familyOk?: boolean | null;
  photos?: string[] | null;
};

// Card view - fields a stay, food, or activity card can render without inventing data.
export type CatalogCardView = {
  variant: "stay" | "food" | "activity" | "service";
  category: "alojamiento" | "gastronomia" | "actividades" | "servicios";
  id: string;
  title: string;
  badge: string;
  facts: string[];
  pills: string[];
  photos: string[];
  priceLabel: string;
  actionLabel: string;
  actionHref: string;
  listingHref: string;
  rating: string;
  statusLabel: string;
  note: string;
  initials: string;
};

// Rubro routes - home search opens the matching public directory.
const SEARCH_PATHS: Record<HomeSearchInput["rubro"], string> = {
  stay: "/alojamientos/",
  food: "/gastronomia/",
  activity: "/actividades/",
  guide: "/guias/",
  service: "/servicios/",
};

// Stay type labels - card kicker uses the same Spanish names as the directory.
const STAY_TYPE_LABELS: Record<string, string> = {
  house: "Casa",
  cabin: "Cabaña",
  apartment: "Departamento",
  apartment_hotel: "Apart hotel",
  hostel: "Hostel",
  camping: "Camping / Glamping",
};

const RUBRO_LABELS: Record<CatalogListing["rubro"], string> = {
  stay: "Dónde dormir",
  food: "Dónde comer",
  service: "Servicios",
  guide: "Qué hacer",
};

// Stay fact labels - short visitor words, preferred amenities first.
const STAY_FACT_AMENITIES: Array<[string, string]> = [
  ["grill", "Parrilla"],
  ["pool", "Pileta"],
  ["wifi", "Wi-Fi"],
  ["wifi_workspace", "Wi-Fi"],
  ["parking", "Estacionamiento"],
  ["heating_wood", "Calefacción a leña"],
  ["full_kitchen", "Cocina completa"],
  ["jacuzzi", "Jacuzzi"],
];

const HIGHLIGHT_LABELS: Record<string, string> = {
  waterfront: "Vista al lago",
  great_views: "Vistas",
  forest: "Bosque",
  central: "Céntrico",
};

const CARD_CATEGORY: Record<CatalogListing["rubro"], CatalogCardView["category"]> = {
  stay: "alojamiento",
  food: "gastronomia",
  guide: "actividades",
  service: "servicios",
};

type CouponRow = {
  id: string;
  listingId: string;
  title: string;
  conditions?: string;
  expiresAt: string;
  stock: number;
};

type ListingRow = {
  id: string;
  providerId: string;
  publishStatus: string;
};

type ProviderRow = {
  id: string;
  slug: string;
  publishStatus: string;
  status: string;
};

export type HomeCouponCard = CouponRow & {
  slug: string;
  listingHref: string;
};

export type HomeListingCard = CatalogListing;

// Home search href - directory path plus an optional query and nearby coordinates.
export function homeSearchHref(input: HomeSearchInput): string {
  const parsed = homeSearchSchema.parse(input);
  const path = SEARCH_PATHS[parsed.rubro];
  const params = new URLSearchParams();
  const query = (parsed.query || "").trim();
  if (query) params.set("q", query);
  if (typeof parsed.lat === "number" && typeof parsed.lng === "number") {
    params.set("lat", String(parsed.lat));
    params.set("lng", String(parsed.lng));
  }
  const search = params.toString();
  return search ? `${path}?${search}` : path;
}

// Home coupons - published listing, active provider, stock, and expiry.
export function selectHomeCoupons(
  coupons: CouponRow[],
  listings: ListingRow[],
  providers: ProviderRow[],
  today: string,
  limit = 6,
): HomeCouponCard[] {
  const listingById = new Map(listings.map((row) => [row.id, row]));
  const providerById = new Map(providers.map((row) => [row.id, row]));
  return coupons
    .filter((coupon) => coupon.stock > 0 && coupon.expiresAt >= today)
    .map((coupon) => {
      const listing = listingById.get(coupon.listingId);
      const provider = listing ? providerById.get(listing.providerId) : undefined;
      if (!listing || listing.publishStatus !== "published") return null;
      if (!provider || provider.publishStatus !== "published" || provider.status !== "active") return null;
      return {
        ...coupon,
        slug: provider.slug,
        listingHref: `/prestadores/${provider.slug}/`,
      };
    })
    .filter((row): row is HomeCouponCard => Boolean(row))
    .slice(0, limit);
}

// Home cards - published rows of one rubro, highest rank first.
export function selectHomeCards(items: CatalogListing[], rubro: CatalogListing["rubro"], limit = 6): HomeListingCard[] {
  return items
    .filter((item) => item.published && item.rubro === rubro && item.listingHref)
    .slice()
    .sort((a, b) => (b.rankScore || 0) - (a.rankScore || 0))
    .slice(0, limit);
}

// Card metadata - spaced layers the home and directory cards can render.
export function cardMetadata(item: CatalogListing) {
  const kicker =
    item.rubro === "stay"
      ? STAY_TYPE_LABELS[item.propertyType || ""] || RUBRO_LABELS.stay
      : RUBRO_LABELS[item.rubro];
  return {
    title: item.title,
    kicker,
    zone: item.zone || "",
    detail: item.maxGuests ? `${item.maxGuests} huéspedes` : "",
    price: item.price || "",
    href: item.listingHref || "",
    photo: item.heroPhoto || "",
  };
}

// Card view - stay, food, and activity layouts from published fields only.
export function cardView(item: CatalogCardInput): CatalogCardView {
  const photos = uniquePhotos(item.photos, item.heroPhoto);
  const listingHref = item.listingHref || "";
  const base = {
    id: item.slug,
    title: item.title,
    photos,
    listingHref,
    rating: "",
    note: publicNote(item.description),
    initials: initialsFor(item.title),
    category: CARD_CATEGORY[item.rubro],
  };

  if (item.rubro === "stay") {
    const type = STAY_TYPE_LABELS[item.propertyType || ""] || "";
    return {
      ...base,
      variant: "stay",
      badge: [type, item.zone || ""].filter(Boolean).join(" · "),
      facts: stayFacts(item),
      pills: [],
      priceLabel: priceLabel(item.price),
      actionLabel: "Consultar disponibilidad",
      actionHref: listingHref,
      statusLabel: "",
    };
  }

  if (item.rubro === "food") {
    const whatsapp = digits(item.whatsapp);
    return {
      ...base,
      variant: "food",
      badge: (item.categories || [])[0] || RUBRO_LABELS.food,
      facts: item.zone ? [item.zone] : [],
      pills: (item.categories || []).slice(0, 4),
      priceLabel: priceLabel(item.price),
      actionLabel: whatsapp ? "Pedir por WhatsApp" : "Ver menú",
      actionHref: whatsapp ? `https://wa.me/${whatsapp}` : listingHref,
      statusLabel: item.zone || "",
    };
  }

  if (item.rubro === "guide") {
    const facts = [item.zone || "", item.familyOk ? "Familiar" : ""].filter(Boolean);
    return {
      ...base,
      variant: "activity",
      badge: (item.categories || [])[0] || "Experiencia",
      facts,
      pills: [],
      priceLabel: priceLabel(item.price),
      actionLabel: "Ver Experiencia",
      actionHref: listingHref,
      statusLabel: "",
    };
  }

  return {
    ...base,
    variant: "service",
    badge: RUBRO_LABELS.service,
    facts: item.zone ? [item.zone] : [],
    pills: [],
    priceLabel: priceLabel(item.price),
    actionLabel: "Ver ficha",
    actionHref: listingHref,
    statusLabel: "",
  };
}

// Stay facts - capacity, bedrooms, preferred amenities, then one location highlight.
function stayFacts(item: CatalogCardInput): string[] {
  const facts: string[] = [];
  if (item.maxGuests) facts.push(`${item.maxGuests} huéspedes`);
  if (item.bedroomCount) facts.push(`${item.bedroomCount} dorm.`);
  const amenities = item.amenityIds || [];
  for (const [id, label] of STAY_FACT_AMENITIES) {
    if (facts.length >= 3) break;
    if (amenities.includes(id) && !facts.includes(label)) facts.push(label);
  }
  const highlight = (item.locationHighlights || []).map((id) => HIGHLIGHT_LABELS[id]).find(Boolean);
  if (highlight && facts.length < 4) facts.push(highlight);
  return facts.slice(0, 4);
}

// Published price - keep an existing "Desde" or "Consultar" label.
function priceLabel(price?: string | null): string {
  const text = String(price || "").trim();
  if (!text) return "Consultar precio";
  if (/^desde\b/i.test(text) || /consultar/i.test(text)) return text;
  return `Desde ${text}`;
}

// Public note - demo copy stays off the card.
function publicNote(description?: string | null): string {
  const text = String(description || "").trim();
  if (!text || /^datos de prueba/i.test(text)) return "";
  return text.length > 110 ? `${text.slice(0, 107).trim()}…` : text;
}

function uniquePhotos(photos: string[] | null | undefined, hero?: string | null): string[] {
  const rows = [...(photos || []), hero || ""].map((path) => String(path || "").trim()).filter(Boolean);
  return Array.from(new Set(rows)).slice(0, 5);
}

function digits(value?: string | null): string {
  return String(value || "").replace(/\D/g, "");
}

function initialsFor(title: string): string {
  return title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}
