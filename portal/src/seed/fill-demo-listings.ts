import { readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { catalogForRubro, SUGGESTED_PHOTO_SPACES } from "../catalog/listing-taxonomy";
import type { Listing, PortalState, Rubro } from "../contracts/types";

const DAY_MS = 24 * 60 * 60 * 1000;
const PHOTO_EXT = /\.(jpe?g|png|webp)$/i;
const THUMBNAIL = /-\d+x\d+\.(jpe?g|png|webp)$/i;
const SKIP_NAME = /screenshot|logo|icon|favicon/i;

// Demo photo library - full-size municipal images already stored in the mirror.
export function listDemoPhotos(repoRoot: string): string[] {
  const root = join(repoRoot, "mirror", "wp-content", "uploads");
  const found: string[] = [];
  walk(root, found);
  return found
    .filter((file) => PHOTO_EXT.test(file) && !THUMBNAIL.test(file) && !SKIP_NAME.test(file))
    .filter((file) => statSync(file).size >= 20000)
    .map((file) => "/" + relative(join(repoRoot, "mirror"), file).replaceAll("\\", "/"))
    .sort();
}

// Demo listing fill - random but stable content so ranking and fichas can be reviewed.
export function fillDemoListings(state: PortalState, photos: string[], now: Date = new Date()): PortalState {
  if (photos.length < 8) throw new Error("Need at least 8 demo photos");
  state.photos = [];
  state.sectors = [];
  state.beds = [];
  state.unavailableDates = [];
  state.inquiries = [];
  state.contactClicks = [];
  state.coupons = [];

  state.providers.forEach((provider, index) => {
    const listing = state.listings.find((row) => row.providerId === provider.id);
    const profile = state.profiles.find((row) => row.id === provider.profileId);
    if (!listing) return;
    const rng = mulberry32(hashText(provider.slug));
    fillListing(listing, provider.rubro, rng);
    addGallery(state, listing, provider.rubro, photos, rng);
    addActivity(state, listing, profile, provider.id, index, rng, now);
  });
  return state;
}

// Listing facts - price, description, taxonomy, and stay capacity.
function fillListing(listing: Listing, rubro: Rubro, rng: () => number) {
  const amenities = catalogForRubro(rubro).filter((item) => item.kind === "amenity").map((item) => item.id);
  const offerings = catalogForRubro(rubro).filter((item) => item.kind === "offering").map((item) => item.id);
  const languages = ["lang_es", ...pickMany(["lang_en", "lang_pt"], rng, int(rng, 0, 2))];
  listing.description = demoDescription(listing, rubro);
  listing.approximatePriceText = demoPrice(rubro, rng);
  listing.currencyHint = "ARS";
  listing.amenityIds = pickMany(amenities, rng, int(rng, 3, Math.min(8, amenities.length)));
  listing.offeringIds = pickMany(offerings, rng, int(rng, 1, Math.min(3, offerings.length)));
  listing.hostLanguages = languages;
  listing.locationHighlights = rubro === "stay" ? pickMany(["waterfront", "great_views", "forest", "central"], rng, int(rng, 1, 2)) : [];
  if (rubro !== "stay") return;
  listing.placeType = rng() < 0.18 ? "private_room" : "entire";
  listing.maxGuests = int(rng, 2, 8);
  listing.bedroomCount = int(rng, 1, Math.min(4, listing.maxGuests));
  listing.bathroomCount = int(rng, 1, 3);
  listing.pets = rng() < 0.45;
  listing.familyOk = rng() < 0.7;
  listing.freeCancellation = rng() < 0.4;
  listing.selfCheckin = rng() < 0.35;
}

// Gallery - hero set, optional banner, and a short photo tour.
function addGallery(state: PortalState, listing: Listing, rubro: Rubro, photos: string[], rng: () => number) {
  const chosen = pickMany(photos, rng, Math.min(8, photos.length));
  chosen.slice(0, 5).forEach((path, rank) => {
    state.photos.push({
      id: `pho_${listing.id}_hero_${rank + 1}`,
      listingId: listing.id,
      path,
      sort: rank + 1,
      kind: "hero",
      heroRank: rank + 1,
      sectorId: null,
      promoText: null,
    });
  });
  listing.hostAvatarPath = chosen[0] ?? null;
  if (rng() < 0.4) {
    state.photos.push({
      id: `pho_${listing.id}_banner`,
      listingId: listing.id,
      path: chosen[5] ?? chosen[0],
      sort: 20,
      kind: "banner",
      heroRank: null,
      sectorId: null,
      promoText: "Datos de prueba: consulta de demostración, sin reserva online.",
    });
  }
  const spaces = rubro === "stay" ? SUGGESTED_PHOTO_SPACES.slice(0, 3) : SUGGESTED_PHOTO_SPACES.slice(4, 5);
  spaces.forEach((space, spaceIndex) => {
    const sectorId = `sec_${listing.id}_${space.id}`;
    state.sectors.push({
      id: sectorId,
      listingId: listing.id,
      sectorType: space.id,
      label: space.label,
      bedNote: rubro === "stay" && space.id === "bedroom" ? `${listing.bedroomCount} dormitorio(s) de prueba` : null,
      sort: spaceIndex + 1,
    });
    const path = chosen[(spaceIndex + 2) % chosen.length];
    state.photos.push({
      id: `pho_${listing.id}_${space.id}`,
      listingId: listing.id,
      path,
      sort: 10 + spaceIndex,
      kind: "sector",
      heroRank: null,
      sectorId,
      promoText: null,
    });
  });
  if (rubro === "stay") {
    state.beds.push({
      id: `bed_${listing.id}_double`,
      listingId: listing.id,
      bedType: "double",
      quantity: Math.max(1, listing.bedroomCount ?? 1),
      sectorId: null,
    });
    if ((listing.maxGuests ?? 0) > 2) {
      state.beds.push({
        id: `bed_${listing.id}_single`,
        listingId: listing.id,
        bedType: "single",
        quantity: 1,
        sectorId: null,
      });
    }
  }
}

// Activity signals - content edits, logins, inquiries, and contact clicks.
function addActivity(
  state: PortalState,
  listing: Listing,
  profile: PortalState["profiles"][number] | undefined,
  providerId: string,
  index: number,
  rng: () => number,
  now: Date,
) {
  listing.contentUpdatedAt = daysAgo(now, int(rng, 0, 36), int(rng, 8, 20));
  if (profile) profile.lastConnectedAt = rng() < 0.12 ? null : daysAgo(now, int(rng, 0, 24), int(rng, 7, 21));
  const inquiryCount = int(rng, 0, 5);
  for (let i = 0; i < inquiryCount; i += 1) {
    state.inquiries.push({
      id: `inq_${listing.id}_${i + 1}`,
      providerId,
      listingId: listing.id,
      name: "Visitante de prueba",
      email: `visita${index + 1}-${i + 1}@example.test`,
      message: "Consulta de demostración para ver el orden del directorio.",
      checkIn: null,
      checkOut: null,
      partySize: null,
      couponClaimId: null,
      status: "pending",
      createdAt: daysAgo(now, int(rng, 0, 40), 15),
    });
  }
  const channels = ["whatsapp", "phone", "email"] as const;
  const clickCount = int(rng, 0, 7);
  for (let i = 0; i < clickCount; i += 1) {
    state.contactClicks.push({
      id: `clk_${listing.id}_${i + 1}`,
      providerId,
      channel: channels[i % channels.length],
      visitorKey: `demo-visitor-${index + 1}-${i + 1}`,
      createdAt: daysAgo(now, int(rng, 0, 50), 16),
    });
  }
  if (listing.propertyType) {
    const blocked = int(rng, 0, 3);
    for (let i = 0; i < blocked; i += 1) {
      const date = new Date(now.getTime() + (int(rng, 3, 40) + i) * DAY_MS);
      state.unavailableDates.push({ listingId: listing.id, date: date.toISOString().slice(0, 10) });
    }
  }
  if (rng() < 0.35) {
    state.coupons.push({
      id: `cpn_${listing.id}`,
      providerId,
      listingId: listing.id,
      title: "Beneficio de prueba",
      conditions: "Un uso por email. Datos de demostración.",
      expiresAt: "2027-12-31",
      stock: int(rng, 3, 12),
    });
  }
}

// Demo copy - marks every ficha as sample data and keeps the provider name.
function demoDescription(listing: Listing, rubro: Rubro): string {
  const place = listing.zone || "Epuyén";
  const kind = rubro === "stay" ? "alojamiento" : rubro === "food" ? "propuesta gastronómica" : rubro === "guide" ? "salida guiada" : "servicio";
  return `Datos de prueba. ${listing.title} es un ${kind} de demostración en ${place}, cargado para revisar fotos, ficha y el orden por actividad.`;
}

// Demo price - numeric text so the stay price filter can run.
function demoPrice(rubro: Rubro, rng: () => number): string {
  const ranges: Record<Rubro, [number, number]> = {
    stay: [32000, 98000],
    food: [8000, 24000],
    service: [15000, 70000],
    guide: [12000, 45000],
  };
  const [min, max] = ranges[rubro];
  const amount = Math.round(int(rng, min, max) / 500) * 500;
  return `ARS ${String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

// File walk - collect upload paths without leaving the mirror.
function walk(dir: string, found: string[]) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path, found);
    else found.push(path);
  }
}

// Stable picker - same slug keeps the same demo fill across seed runs.
function pickMany<T>(items: T[], rng: () => number, count: number): T[] {
  const pool = [...items];
  const picked: T[] = [];
  while (pool.length && picked.length < count) {
    const index = Math.floor(rng() * pool.length);
    picked.push(pool.splice(index, 1)[0]);
  }
  return picked;
}

function int(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function daysAgo(now: Date, days: number, hour: number): string {
  const stamp = new Date(now.getTime() - days * DAY_MS);
  stamp.setUTCHours(hour, 0, 0, 0);
  return stamp.toISOString();
}

function hashText(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let value = seed;
  return () => {
    value += 0x6d2b79f5;
    let next = value;
    next = Math.imul(next ^ (next >>> 15), next | 1);
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}
