import type {
  Coupon,
  CouponClaim,
  Inquiry,
  Listing,
  ListingBed,
  ListingPhoto,
  ListingSector,
  Profile,
  Provider,
} from "../contracts/types";

// Snake-case row mappers - PostgREST columns to the portal snapshot.

export function mapProfile(row: Record<string, unknown>, providerId: string | null): Profile {
  return {
    id: String(row.id),
    email: String(row.email ?? ""),
    passwordHash: "",
    passwordSalt: "",
    role: row.role === "admin" ? "admin" : "provider",
    status: row.status === "disabled" ? "disabled" : "active",
    mustChangePassword: Boolean(row.must_change_password),
    displayName: String(row.display_name ?? ""),
    providerId,
    lastConnectedAt: typeof row.last_connected_at === "string" ? row.last_connected_at : null,
  };
}

export function mapProvider(row: Record<string, unknown>): Provider {
  return {
    id: String(row.id),
    slug: String(row.slug),
    rubro: row.rubro as Provider["rubro"],
    legacyId: String(row.legacy_id ?? row.slug),
    profileId: String(row.profile_id),
    status: row.status === "disabled" ? "disabled" : "active",
    publishStatus: row.publish_status === "published" ? "published" : "unpublished",
    displayName: String(row.display_name ?? ""),
    adminUnpublished: Boolean(row.admin_unpublished),
  };
}

export function mapListing(row: Record<string, unknown>): Listing {
  return {
    id: String(row.id),
    providerId: String(row.provider_id),
    title: String(row.title ?? ""),
    description: String(row.description ?? ""),
    hostName: String(row.host_name ?? ""),
    hostAvatarPath: (row.host_avatar_path as string | null) ?? null,
    hostAvatarUrl: (row.host_avatar_url as string | null) ?? null,
    approximatePriceText: String(row.approximate_price_text ?? ""),
    currencyHint: String(row.currency_hint ?? "ARS"),
    contactEmail: String(row.contact_email ?? ""),
    contactPhone: String(row.contact_phone ?? ""),
    whatsapp: String(row.whatsapp ?? ""),
    lat: typeof row.lat === "number" ? row.lat : null,
    lng: typeof row.lng === "number" ? row.lng : null,
    zone: String(row.zone ?? ""),
    address: String(row.address ?? ""),
    propertyType: (row.property_type as string | null) ?? null,
    placeType: (row.place_type as string | null) ?? null,
    maxGuests: typeof row.max_guests === "number" ? row.max_guests : null,
    bedroomCount: typeof row.bedroom_count === "number" ? row.bedroom_count : null,
    bathroomCount: typeof row.bathroom_count === "number" ? row.bathroom_count : null,
    pets: Boolean(row.pets),
    familyOk: Boolean(row.family_ok),
    freeCancellation: Boolean(row.free_cancellation),
    selfCheckin: Boolean(row.self_checkin),
    hostLanguages: (row.host_languages as string[]) ?? [],
    locationHighlights: (row.location_highlights as string[]) ?? [],
    amenityIds: (row.amenity_ids as string[]) ?? [],
    offeringIds: (row.offering_ids as string[]) ?? [],
    amenityExtras: (row.amenity_extras as string[]) ?? [],
    offeringExtras: (row.offering_extras as string[]) ?? [],
    categories: (row.categories as string[]) ?? [],
    publishStatus: row.publish_status === "published" ? "published" : "unpublished",
    contentUpdatedAt: typeof row.content_updated_at === "string" ? row.content_updated_at : null,
  };
}

export function listingRow(listing: Listing) {
  return {
    id: listing.id,
    provider_id: listing.providerId,
    title: listing.title,
    description: listing.description,
    host_name: listing.hostName,
    host_avatar_path: listing.hostAvatarPath,
    host_avatar_url: listing.hostAvatarUrl,
    approximate_price_text: listing.approximatePriceText,
    currency_hint: listing.currencyHint,
    contact_email: listing.contactEmail,
    contact_phone: listing.contactPhone,
    whatsapp: listing.whatsapp,
    lat: listing.lat,
    lng: listing.lng,
    zone: listing.zone,
    address: listing.address,
    property_type: listing.propertyType,
    place_type: listing.placeType,
    max_guests: listing.maxGuests,
    bedroom_count: listing.bedroomCount,
    bathroom_count: listing.bathroomCount,
    pets: listing.pets,
    family_ok: listing.familyOk,
    free_cancellation: listing.freeCancellation,
    self_checkin: listing.selfCheckin,
    host_languages: listing.hostLanguages,
    location_highlights: listing.locationHighlights,
    amenity_ids: listing.amenityIds,
    offering_ids: listing.offeringIds,
    amenity_extras: listing.amenityExtras,
    offering_extras: listing.offeringExtras,
    categories: listing.categories,
    publish_status: listing.publishStatus,
    content_updated_at: listing.contentUpdatedAt,
    updated_at: new Date().toISOString(),
  };
}

export function mapPhoto(row: Record<string, unknown>): ListingPhoto {
  return {
    id: String(row.id),
    listingId: String(row.listing_id),
    path: String(row.path),
    sort: Number(row.sort ?? 0),
    kind: row.kind as ListingPhoto["kind"],
    heroRank: typeof row.hero_rank === "number" ? row.hero_rank : null,
    sectorId: (row.sector_id as string | null) ?? null,
    promoText: (row.promo_text as string | null) ?? null,
  };
}

export function mapSector(row: Record<string, unknown>): ListingSector {
  return {
    id: String(row.id),
    listingId: String(row.listing_id),
    sectorType: String(row.sector_type),
    label: String(row.label),
    bedNote: (row.bed_note as string | null) ?? null,
    sort: Number(row.sort ?? 0),
  };
}

export function mapBed(row: Record<string, unknown>): ListingBed {
  return {
    id: String(row.id),
    listingId: String(row.listing_id),
    bedType: row.bed_type as ListingBed["bedType"],
    quantity: Number(row.quantity ?? 0),
    sectorId: (row.sector_id as string | null) ?? null,
  };
}

export function mapCoupon(row: Record<string, unknown>): Coupon {
  return {
    id: String(row.id),
    providerId: String(row.provider_id),
    listingId: String(row.listing_id),
    title: String(row.title ?? ""),
    conditions: String(row.conditions ?? ""),
    expiresAt: String(row.expires_at ?? ""),
    stock: Number(row.stock ?? 0),
  };
}

export function mapClaim(row: Record<string, unknown>): CouponClaim {
  return {
    id: String(row.id),
    couponId: String(row.coupon_id),
    email: String(row.email ?? ""),
    code: String(row.code ?? ""),
    redeemedAt: (row.redeemed_at as string | null) ?? null,
    createdAt: String(row.created_at ?? ""),
  };
}

export function mapInquiry(row: Record<string, unknown>): Inquiry {
  return {
    id: String(row.id),
    providerId: String(row.provider_id),
    listingId: String(row.listing_id),
    name: String(row.name ?? ""),
    email: String(row.email ?? ""),
    message: String(row.message ?? ""),
    checkIn: (row.check_in as string | null) ?? null,
    checkOut: (row.check_out as string | null) ?? null,
    partySize: typeof row.party_size === "number" ? row.party_size : null,
    couponClaimId: (row.coupon_claim_id as string | null) ?? null,
    status: (row.status as Inquiry["status"]) ?? "pending",
    createdAt: String(row.created_at ?? ""),
  };
}
