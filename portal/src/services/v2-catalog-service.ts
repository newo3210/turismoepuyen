import { homeSearchSchema, type CatalogListing, type HomeSearchInput } from "../contracts/v2-catalog";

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
