import {
  PHOTO_LIMITS,
  findCatalogItem,
  groupSelectedItems,
  splitAmenitiesAndOfferings,
} from "../catalog/listing-taxonomy";
import { listingUpdateSchema, photoAddSchema, sectorSchema } from "../contracts/listing";
import type { Listing, ListingPhoto, PortalState, Rubro } from "../contracts/types";
import { newId } from "../lib/ids";
import type { PortalRepository } from "../repositories/portal-repository";
import { stampContentUpdated } from "./ranking-service";
import { requireOwner, requireReadyProfile } from "./session";

// Listing service - editor saves, photo caps, public tour, immediate publish.
export class ListingService {
  constructor(private readonly repo: PortalRepository) {}

  async getOwnListing(token: string) {
    const state = await this.repo.load();
    const profile = requireReadyProfile(state, token);
    if (!profile.providerId) throw new Error("No listing for this account");
    const listing = state.listings.find((row) => row.providerId === profile.providerId);
    if (!listing) throw new Error("Listing not found");
    return listing;
  }

  async save(token: string, providerId: string, input: unknown) {
    const state = await this.repo.load();
    requireOwner(state, token, providerId);
    const parsed = listingUpdateSchema.parse(input);
    this.assertCatalogIds(parsed.amenityIds ?? [], parsed.rubro);
    this.assertCatalogIds(parsed.offeringIds ?? [], parsed.rubro);
    const listing = this.mustListing(state, providerId);
    const before = listingSnapshot(state, listing.id);
    listing.title = parsed.title;
    listing.description = parsed.description ?? listing.description;
    listing.hostName = parsed.hostName ?? listing.hostName;
    if (parsed.hostAvatarUrl !== undefined) listing.hostAvatarUrl = parsed.hostAvatarUrl;
    listing.approximatePriceText = parsed.approximatePriceText ?? listing.approximatePriceText;
    listing.currencyHint = parsed.currencyHint ?? listing.currencyHint;
    listing.contactEmail = parsed.contactEmail ?? listing.contactEmail;
    listing.contactPhone = parsed.contactPhone ?? listing.contactPhone;
    listing.whatsapp = parsed.whatsapp ?? listing.whatsapp;
    listing.lat = parsed.lat === undefined ? listing.lat : parsed.lat;
    listing.lng = parsed.lng === undefined ? listing.lng : parsed.lng;
    listing.zone = parsed.zone ?? listing.zone;
    listing.address = parsed.address ?? listing.address;
    if (parsed.rubro === "stay") {
      listing.propertyType = parsed.propertyType ?? listing.propertyType;
      listing.placeType = parsed.placeType ?? listing.placeType;
      listing.maxGuests = parsed.maxGuests ?? listing.maxGuests;
      listing.bedroomCount = parsed.bedroomCount ?? listing.bedroomCount;
      listing.bathroomCount = parsed.bathroomCount ?? listing.bathroomCount;
      listing.pets = parsed.pets ?? listing.pets;
      listing.familyOk = parsed.familyOk ?? listing.familyOk;
      listing.freeCancellation = parsed.freeCancellation ?? listing.freeCancellation;
      listing.selfCheckin = parsed.selfCheckin ?? listing.selfCheckin;
      listing.locationHighlights = parsed.locationHighlights ?? listing.locationHighlights;
    }
    listing.hostLanguages = parsed.hostLanguages ?? listing.hostLanguages;
    listing.amenityIds = parsed.amenityIds ?? listing.amenityIds;
    listing.offeringIds = parsed.offeringIds ?? listing.offeringIds;
    listing.amenityExtras = parsed.amenityExtras ?? listing.amenityExtras;
    listing.offeringExtras = parsed.offeringExtras ?? listing.offeringExtras;
    const provider = state.providers.find((row) => row.id === providerId);
    if (!provider) throw new Error("Provider not found");
    if (provider.status === "disabled") throw new Error("Account disabled");
    if (!provider.adminUnpublished && provider.status !== "disabled") {
      listing.publishStatus = "published";
      provider.publishStatus = "published";
    }
    if (parsed.beds) {
      state.beds = state.beds.filter((row) => row.listingId !== listing.id);
      for (const bed of parsed.beds) {
        if (bed.quantity <= 0) continue;
        state.beds.push({
          id: newId("bed"),
          listingId: listing.id,
          bedType: bed.bedType,
          quantity: bed.quantity,
          sectorId: bed.sectorId ?? null,
        });
      }
    }
    if (listingSnapshot(state, listing.id) !== before) stampContentUpdated(state, providerId);
    await this.repo.save(state);
    return listing;
  }

  async addSector(token: string, providerId: string, input: unknown) {
    const state = await this.repo.load();
    requireOwner(state, token, providerId);
    const parsed = sectorSchema.parse(input);
    const listing = this.mustListing(state, providerId);
    const existing = state.sectors.filter((row) => row.listingId === listing.id);
    if (existing.length >= PHOTO_LIMITS.sectors) throw new Error("Sector cap reached");
    const sector = {
      id: newId("sec"),
      listingId: listing.id,
      sectorType: parsed.sectorType,
      label: parsed.label,
      bedNote: parsed.bedNote ?? null,
      sort: existing.length + 1,
    };
    state.sectors.push(sector);
    stampContentUpdated(state, providerId);
    await this.repo.save(state);
    return sector;
  }

  async addPhoto(token: string, providerId: string, input: unknown) {
    const state = await this.repo.load();
    requireOwner(state, token, providerId);
    const parsed = photoAddSchema.parse(input);
    const listing = this.mustListing(state, providerId);
    const photos = state.photos.filter((row) => row.listingId === listing.id);
    if (parsed.kind === "hero" && photos.filter((row) => row.kind === "hero").length >= PHOTO_LIMITS.hero) {
      throw new Error("Hero photo cap reached");
    }
    if (parsed.kind === "banner" && photos.filter((row) => row.kind === "banner").length >= PHOTO_LIMITS.banners) {
      throw new Error("Banner cap reached");
    }
    if (parsed.kind === "sector") {
      if (!parsed.sectorId) throw new Error("Sector photo requires a sector");
      const count = photos.filter((row) => row.kind === "sector" && row.sectorId === parsed.sectorId).length;
      if (count >= PHOTO_LIMITS.photosPerSector) throw new Error("Sector photo cap reached");
    }
    const photo: ListingPhoto = {
      id: newId("pho"),
      listingId: listing.id,
      path: parsed.path,
      sort: photos.length + 1,
      kind: parsed.kind,
      heroRank: parsed.kind === "hero" ? parsed.heroRank ?? photos.filter((row) => row.kind === "hero").length + 1 : null,
      sectorId: parsed.sectorId ?? null,
      promoText: parsed.promoText ?? null,
    };
    state.photos.push(photo);
    stampContentUpdated(state, providerId);
    await this.repo.save(state);
    return photo;
  }

  async replacePhoto(token: string, providerId: string, photoId: string, path: string) {
    const state = await this.repo.load();
    requireOwner(state, token, providerId);
    const listing = this.mustListing(state, providerId);
    const photo = state.photos.find((row) => row.id === photoId && row.listingId === listing.id);
    if (!photo) throw new Error("Photo not found");
    if (photo.path !== path) {
      photo.path = path;
      stampContentUpdated(state, providerId);
    }
    await this.repo.save(state);
    return photo;
  }

  async updatePhotoPromo(token: string, providerId: string, photoId: string, promoText: string) {
    const state = await this.repo.load();
    requireOwner(state, token, providerId);
    const listing = this.mustListing(state, providerId);
    const photo = state.photos.find((row) => row.id === photoId && row.listingId === listing.id);
    if (!photo) throw new Error("Photo not found");
    if (photo.promoText !== promoText) {
      photo.promoText = promoText;
      stampContentUpdated(state, providerId);
    }
    await this.repo.save(state);
    return photo;
  }

  async updateSectorNote(token: string, providerId: string, sectorId: string, bedNote: string | null) {
    const state = await this.repo.load();
    requireOwner(state, token, providerId);
    const listing = this.mustListing(state, providerId);
    const sector = state.sectors.find((row) => row.id === sectorId && row.listingId === listing.id);
    if (!sector) throw new Error("Sector not found");
    if (sector.bedNote !== bedNote) {
      sector.bedNote = bedNote;
      stampContentUpdated(state, providerId);
    }
    await this.repo.save(state);
    return sector;
  }

  async setAvatar(token: string, providerId: string, input: { path?: string; url?: string }) {
    const state = await this.repo.load();
    requireOwner(state, token, providerId);
    const listing = this.mustListing(state, providerId);
    if (listing.hostAvatarPath || listing.hostAvatarUrl) throw new Error("Avatar cap reached");
    if (input.url && !input.url.startsWith("https://")) throw new Error("Avatar URL must be https");
    listing.hostAvatarPath = input.path ?? null;
    listing.hostAvatarUrl = input.url ?? null;
    stampContentUpdated(state, providerId);
    await this.repo.save(state);
    return listing;
  }

  async listPhotos(listingId: string) {
    const state = await this.repo.load();
    return state.photos.filter((row) => row.listingId === listingId);
  }

  async publicPhotoTour(slug: string) {
    const state = await this.repo.load();
    const listing = this.publicListing(state, slug);
    if (!listing) return [];
    return state.sectors
      .filter((sector) => sector.listingId === listing.id)
      .map((sector) => ({
        ...sector,
        photos: state.photos.filter((photo) => photo.kind === "sector" && photo.sectorId === sector.id),
      }))
      .filter((group) => group.photos.length > 0);
  }

  async getPublicBySlug(slug: string) {
    const state = await this.repo.load();
    const listing = this.publicListing(state, slug);
    if (!listing) return null;
    const provider = state.providers.find((row) => row.id === listing.providerId)!;
    const grouped = splitAmenitiesAndOfferings(listing.amenityIds, listing.offeringIds);
    return {
      ...listing,
      slug: provider.slug,
      rubro: provider.rubro,
      amenityGroups: grouped.amenityGroups,
      offeringGroups: grouped.offeringGroups,
      highlightGroups: groupSelectedItems(listing.locationHighlights),
      photos: state.photos.filter((row) => row.listingId === listing.id),
      sectors: await this.publicPhotoTour(slug),
      beds: state.beds.filter((row) => row.listingId === listing.id),
      coupons: state.coupons.filter(
        (row) => row.listingId === listing.id && row.stock > 0 && !couponExpired(row.expiresAt),
      ),
      unavailableDates: state.unavailableDates.filter((row) => row.listingId === listing.id).map((row) => row.date),
    };
  }

  private mustListing(state: PortalState, providerId: string): Listing {
    const listing = state.listings.find((row) => row.providerId === providerId);
    if (!listing) throw new Error("Listing not found");
    return listing;
  }

  private publicListing(state: PortalState, slug: string): Listing | null {
    const provider = state.providers.find((row) => row.slug === slug);
    if (!provider || provider.status === "disabled" || provider.publishStatus !== "published") return null;
    const listing = state.listings.find((row) => row.providerId === provider.id);
    if (!listing || listing.publishStatus !== "published") return null;
    return listing;
  }

  private assertCatalogIds(ids: string[], rubro: Rubro) {
    for (const id of ids) {
      const item = findCatalogItem(id);
      if (!item || !item.rubros.includes(rubro)) throw new Error(`Unknown catalog id: ${id}`);
    }
  }
}

// Listing snapshot - compare public content without the activity timestamp.
function listingSnapshot(state: PortalState, listingId: string): string {
  const listing = state.listings.find((row) => row.id === listingId);
  const beds = state.beds
    .filter((row) => row.listingId === listingId)
    .map((row) => ({ bedType: row.bedType, quantity: row.quantity, sectorId: row.sectorId }));
  return JSON.stringify({ listing: listing ? { ...listing, contentUpdatedAt: null } : null, beds });
}

// Coupon expiry - compare calendar dates so a same-day coupon stays visible.
function couponExpired(expiresAt: string): boolean {
  const today = new Date().toISOString().slice(0, 10);
  return expiresAt.slice(0, 10) < today;
}
