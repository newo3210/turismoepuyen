// Rubro - provider category used by listings, search, and the editor.
export type Rubro = "stay" | "food" | "service" | "guide";

// Portal role - exactly admin or provider.
export type PortalRole = "admin" | "provider";

// Account status - disabled accounts cannot sign in.
export type AccountStatus = "active" | "disabled";

// Publish status - unpublished listings stay hidden from visitors.
export type PublishStatus = "published" | "unpublished";

// Photo kind - hero, banner, or sector tour image.
export type PhotoKind = "hero" | "banner" | "sector";

// Inquiry status - stay confirm/decline plus generic contact.
export type InquiryStatus = "pending" | "confirmed" | "declined";

// Profile - login identity, role, and password lifecycle flags.
export type Profile = {
  id: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  role: PortalRole;
  status: AccountStatus;
  mustChangePassword: boolean;
  displayName: string;
  providerId: string | null;
  lastConnectedAt: string | null;
};

// Provider - public business record linked to one listing.
export type Provider = {
  id: string;
  slug: string;
  rubro: Rubro;
  legacyId: string;
  profileId: string;
  status: AccountStatus;
  publishStatus: PublishStatus;
  displayName: string;
  adminUnpublished: boolean;
};

// Bed inventory row - type plus quantity, optional sector.
export type ListingBed = {
  id: string;
  listingId: string;
  bedType: "double" | "single" | "sofa";
  quantity: number;
  sectorId: string | null;
};

// Listing - shared fields plus stay taxonomy.
export type Listing = {
  id: string;
  providerId: string;
  title: string;
  description: string;
  hostName: string;
  hostAvatarPath: string | null;
  hostAvatarUrl: string | null;
  approximatePriceText: string;
  currencyHint: string;
  contactEmail: string;
  contactPhone: string;
  whatsapp: string;
  lat: number | null;
  lng: number | null;
  zone: string;
  address: string;
  propertyType: string | null;
  placeType: string | null;
  maxGuests: number | null;
  bedroomCount: number | null;
  bathroomCount: number | null;
  pets: boolean;
  familyOk: boolean;
  freeCancellation: boolean;
  selfCheckin: boolean;
  hostLanguages: string[];
  locationHighlights: string[];
  amenityIds: string[];
  offeringIds: string[];
  amenityExtras: string[];
  offeringExtras: string[];
  categories: string[];
  publishStatus: PublishStatus;
  contentUpdatedAt: string | null;
};

// Photo - stored path and placement on the listing.
export type ListingPhoto = {
  id: string;
  listingId: string;
  path: string;
  sort: number;
  kind: PhotoKind;
  heroRank: number | null;
  sectorId: string | null;
  promoText: string | null;
};

// Photo sector - optional prompted space with photos.
export type ListingSector = {
  id: string;
  listingId: string;
  sectorType: string;
  label: string;
  bedNote: string | null;
  sort: number;
};

// Coupon - published offer beside the approximate price.
export type Coupon = {
  id: string;
  providerId: string;
  listingId: string;
  title: string;
  conditions: string;
  expiresAt: string;
  stock: number;
};

// Coupon claim - unique per coupon and email.
export type CouponClaim = {
  id: string;
  couponId: string;
  email: string;
  code: string;
  redeemedAt: string | null;
  createdAt: string;
};

// Inquiry - contact or stay request, optional coupon claim.
export type Inquiry = {
  id: string;
  providerId: string;
  listingId: string;
  name: string;
  email: string;
  message: string;
  checkIn: string | null;
  checkOut: string | null;
  partySize: number | null;
  couponClaimId: string | null;
  status: InquiryStatus;
  createdAt: string;
};

// Session - local demo auth token.
export type Session = {
  token: string;
  profileId: string;
};

// Contact channel - visitor clicks that count toward directory ranking.
export type ContactChannel = "whatsapp" | "phone" | "email";

// Contact click - one visitor action on a provider channel.
export type ContactClick = {
  id: string;
  providerId: string;
  channel: ContactChannel;
  visitorKey: string;
  createdAt: string;
};

// Full portal snapshot - shared by memory, JSON, and seed.
export type PortalState = {
  profiles: Profile[];
  providers: Provider[];
  listings: Listing[];
  photos: ListingPhoto[];
  sectors: ListingSector[];
  beds: ListingBed[];
  unavailableDates: Array<{ listingId: string; date: string }>;
  inquiries: Inquiry[];
  coupons: Coupon[];
  claims: CouponClaim[];
  sessions: Session[];
  contactClicks: ContactClick[];
};
