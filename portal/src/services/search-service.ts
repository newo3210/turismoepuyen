import { directorySearchSchema, type DirectorySearch } from "../contracts/search";
import { parseApproximatePrice, rangeOverlaps } from "../lib/dates";
import type { PortalRepository } from "../repositories/portal-repository";
import { rankRubro } from "./ranking-service";

// Search service - published listings only; two-level stay filters.
export class SearchService {
  constructor(private readonly repo: PortalRepository) {}

  async searchDirectory(input: DirectorySearch) {
    const filters = directorySearchSchema.parse(input);
    const state = await this.repo.load();
    const rows = state.providers
      .filter((provider) => provider.status === "active" && provider.publishStatus === "published")
      .map((provider) => {
        const listing = state.listings.find((row) => row.providerId === provider.id);
        return { provider, listing };
      })
      .filter((row) => row.listing && row.listing.publishStatus === "published");

    return rows
      .filter(({ provider, listing }) => {
        if (!listing) return false;
        if (filters.rubro && provider.rubro !== filters.rubro) return false;
        if (filters.query) {
          const hay = [listing.title, listing.zone, listing.description, listing.address].join(" ").toLowerCase();
          if (!hay.includes(filters.query.trim().toLowerCase())) return false;
        }
        if (filters.category && !listing.categories.includes(filters.category)) return false;
        if (filters.zone && listing.zone !== filters.zone) return false;
        if (filters.propertyType && listing.propertyType !== filters.propertyType) return false;
        if (filters.placeType && listing.placeType !== filters.placeType) return false;
        if (filters.minGuests && (listing.maxGuests ?? 0) < filters.minGuests) return false;
        if (filters.bedroomCount && (listing.bedroomCount ?? 0) < filters.bedroomCount) return false;
        if (filters.bathroomCount && (listing.bathroomCount ?? 0) < filters.bathroomCount) return false;
        if (filters.pets && !listing.pets) return false;
        if (filters.familyOk && !listing.familyOk) return false;
        if (filters.freeCancellation && !listing.freeCancellation) return false;
        if (filters.selfCheckin && !listing.selfCheckin) return false;
        if (filters.language && !listing.hostLanguages.includes(filters.language)) return false;
        if (filters.highlight && !listing.locationHighlights.includes(filters.highlight)) return false;
        if (filters.amenityIds?.length && !filters.amenityIds.every((id) => listing.amenityIds.includes(id))) {
          return false;
        }
        if (filters.minBeds) {
          const beds = state.beds.filter((row) => row.listingId === listing.id).reduce((sum, row) => sum + row.quantity, 0);
          if (beds < filters.minBeds) return false;
        }
        if (filters.maxPrice) {
          const price = parseApproximatePrice(listing.approximatePriceText);
          if (price !== null && price > filters.maxPrice) return false;
        }
        if (filters.checkIn && filters.checkOut) {
          const blocked = state.unavailableDates.filter((row) => row.listingId === listing.id).map((row) => row.date);
          if (rangeOverlaps(filters.checkIn, filters.checkOut, blocked)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.provider.rubro !== b.provider.rubro) return a.provider.rubro.localeCompare(b.provider.rubro);
        const ranked = rankRubro(state, a.provider.rubro);
        const order = new Map(ranked.map((row, index) => [row.providerId, index]));
        return (order.get(a.provider.id) ?? 999) - (order.get(b.provider.id) ?? 999);
      })
      .map(({ provider, listing }) => {
        const hero = state.photos
          .filter((photo) => photo.listingId === listing!.id && photo.kind === "hero")
          .sort((a, b) => (a.heroRank ?? 99) - (b.heroRank ?? 99))[0];
        return {
          slug: provider.slug,
          title: listing!.title,
          rubro: provider.rubro,
          zone: listing!.zone,
          price: listing!.approximatePriceText,
          maxGuests: listing!.maxGuests,
          propertyType: listing!.propertyType,
          heroPhoto: hero?.path ?? null,
          listingHref: `/prestadores/${provider.slug}/`,
        };
      });
  }
}
