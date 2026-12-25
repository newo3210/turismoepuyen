import type { PortalState, Rubro } from "../contracts/types";
import { rankScoreFor } from "../services/ranking-service";

// Directory index row - public card metadata keyed without slug collisions.
export type ListingsIndexItem = {
  legacyId: string;
  slug: string;
  rubro: Rubro;
  published: boolean;
  title: string;
  zone: string;
  description: string;
  price: string;
  maxGuests: number | null;
  propertyType: string | null;
  placeType: string | null;
  bedroomCount: number | null;
  bathroomCount: number | null;
  bedCount: number;
  pets: boolean;
  familyOk: boolean;
  freeCancellation: boolean;
  selfCheckin: boolean;
  hostLanguages: string[];
  locationHighlights: string[];
  amenityIds: string[];
  offeringIds: string[];
  categories: string[];
  unavailableDates: string[];
  heroPhoto: string | null;
  listingHref: string | null;
  rankScore: number;
};

// Directory lookup key - same legacy id can exist in two rubros.
export function directoryIndexKey(item: { legacyId: string; rubro: string }): string {
  return `${item.legacyId}::${item.rubro}`;
}

// Build listings index - one row per provider with unique slug hrefs.
export function buildListingsIndex(state: PortalState): { generatedAt: string; items: ListingsIndexItem[] } {
  return {
    generatedAt: new Date().toISOString(),
    items: state.providers.map((provider) => {
      const listing = state.listings.find((row) => row.providerId === provider.id)!;
      const hero = state.photos
        .filter((photo) => photo.listingId === listing.id && photo.kind === "hero")
        .sort((a, b) => (a.heroRank ?? 99) - (b.heroRank ?? 99))[0];
      const published = provider.publishStatus === "published" && provider.status === "active";
      const bedCount = state.beds
        .filter((row) => row.listingId === listing.id)
        .reduce((sum, row) => sum + row.quantity, 0);
      return {
        legacyId: provider.legacyId,
        slug: provider.slug,
        rubro: provider.rubro,
        published,
        title: listing.title,
        zone: listing.zone,
        description: listing.description,
        price: listing.approximatePriceText,
        maxGuests: listing.maxGuests,
        propertyType: listing.propertyType,
        placeType: listing.placeType,
        bedroomCount: listing.bedroomCount,
        bathroomCount: listing.bathroomCount,
        bedCount,
        pets: listing.pets,
        familyOk: listing.familyOk,
        freeCancellation: listing.freeCancellation,
        selfCheckin: listing.selfCheckin,
        hostLanguages: listing.hostLanguages,
        locationHighlights: listing.locationHighlights,
        amenityIds: listing.amenityIds,
        offeringIds: listing.offeringIds,
        categories: listing.categories,
        unavailableDates: state.unavailableDates.filter((row) => row.listingId === listing.id).map((row) => row.date),
        heroPhoto: hero?.path ?? null,
        listingHref: published ? `/prestadores/${provider.slug}/` : null,
        rankScore: rankScoreFor(state, provider.id),
      };
    }),
  };
}
