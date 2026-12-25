import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Listing, PortalState, Provider, Rubro } from "../contracts/types";
import { slugify, uniqueProviderSlug } from "../lib/ids";
import { emptyState } from "../repositories/portal-repository";
import { blankListing } from "../services/admin-service";
import { withPassword } from "../services/auth-service";

type DirectoryItem = {
  id: string;
  name: string;
  categories?: string[];
  responsable?: string;
  address?: string;
  zone?: string;
  email?: string;
  phones?: Array<{ raw?: string; tel?: string; wa?: string }>;
  lat?: number;
  lng?: number;
  image?: string;
  whatsapp?: string;
  notes?: string;
};

type GuideCard = {
  id: string;
  name: string;
  excerpt: string;
  image: string;
};

const DEMO_PROVIDER_PASSWORD = "CambioDemo2026!";
const DEMO_ADMIN_PASSWORD = "AdminDemo2026!";

// Inventory seed - 30 stays, 19 food, 8 services, 4 guides from first-party files.
export function buildSeedState(repoRoot: string): PortalState {
  const stays = readDirectory(resolve(repoRoot, "mirror/data/alojamientos.json"));
  const food = readDirectory(resolve(repoRoot, "mirror/data/gastronomia.json"));
  const services = readDirectory(resolve(repoRoot, "mirror/data/servicios.json"));
  const guides = readGuides(resolve(repoRoot, "mirror/guias/index.html"));
  const state = emptyState();

  // Seed build is sync for tests; password hashes are filled later by write-seed.
  state.profiles.push({
    id: "usr_admin",
    email: "turismo@local",
    passwordHash: "pending",
    passwordSalt: "pending",
    role: "admin",
    status: "active",
    mustChangePassword: false,
    displayName: "Dirección de Turismo",
    providerId: null,
    lastConnectedAt: null,
  });

  stays.forEach((item) => addProvider(state, item, "stay"));
  food.forEach((item) => addProvider(state, item, "food"));
  services.forEach((item) => addProvider(state, item, "service"));
  guides.forEach((guide) =>
    addProvider(
      state,
      {
        id: guide.id,
        name: guide.name,
        categories: ["Guía"],
        notes: guide.excerpt,
        image: guide.image,
        zone: "Epuyén",
      },
      "guide",
    ),
  );
  return state;
}

// Hash demo passwords after the sync inventory import.
export async function hashSeedPasswords(state: PortalState): Promise<PortalState> {
  for (const profile of state.profiles) {
    const password = profile.role === "admin" ? DEMO_ADMIN_PASSWORD : DEMO_PROVIDER_PASSWORD;
    await withPassword(profile, password);
  }
  return state;
}

export const SEED_CREDENTIALS = {
  adminEmail: "turismo@local",
  adminPassword: DEMO_ADMIN_PASSWORD,
  providerPassword: DEMO_PROVIDER_PASSWORD,
};

function readDirectory(filePath: string): DirectoryItem[] {
  const payload = JSON.parse(readFileSync(filePath, "utf8")) as { items: DirectoryItem[] };
  return payload.items ?? [];
}

function readGuides(filePath: string): GuideCard[] {
  const html = readFileSync(filePath, "utf8");
  const cards: GuideCard[] = [];
  const articleRe =
    /<article class="actividades-cards__card[\s\S]*?<img src="([^"]+)" alt="([^"]+)"[\s\S]*?<h3 class="actividades-cards__title"[^>]*>([^<]+)<\/h3>[\s\S]*?<p class="actividades-cards__excerpt"[^>]*>([^<]+)<\/p>/g;
  let match: RegExpExecArray | null;
  while ((match = articleRe.exec(html))) {
    const name = match[3].trim();
    cards.push({
      id: `guia-${slugify(name)}`,
      name,
      excerpt: match[4].trim(),
      image: match[1],
    });
  }
  return cards;
}

function addProvider(state: PortalState, item: DirectoryItem, rubro: Rubro) {
  const slug = uniqueProviderSlug(
    item.id,
    rubro,
    state.providers.map((row) => row.slug),
  );
  const providerId = `prv_${rubro}_${item.id}`;
  const profileId = `usr_${rubro}_${item.id}`;
  const email = item.email && item.email.includes("@") ? item.email : `${slug}@local`;
  state.profiles.push({
    id: profileId,
    email: uniqueEmail(state, email, slug),
    passwordHash: "pending",
    passwordSalt: "pending",
    role: "provider",
    status: "active",
    mustChangePassword: true,
    displayName: item.name,
    providerId,
    lastConnectedAt: null,
  });
  const provider: Provider = {
    id: providerId,
    slug,
    rubro,
    legacyId: item.id,
    profileId,
    status: "active",
      publishStatus: "published",
      displayName: item.name,
      adminUnpublished: false,
    };
  const listing: Listing = blankListing(providerId, item.name, rubro);
  listing.publishStatus = "published";
  listing.description = item.notes || `${item.name} en Epuyén.`;
  listing.hostName = item.responsable || item.name;
  listing.zone = item.zone || "";
  listing.address = item.address || "";
  listing.contactEmail = item.email || "";
  listing.contactPhone = item.phones?.[0]?.tel || item.phones?.[0]?.raw || "";
  listing.whatsapp = item.whatsapp || item.phones?.[0]?.wa || "";
  listing.lat = typeof item.lat === "number" ? item.lat : null;
  listing.lng = typeof item.lng === "number" ? item.lng : null;
  listing.categories = item.categories ?? [];
  if (rubro === "stay") {
    listing.propertyType = mapPropertyType(item.categories ?? []);
    listing.placeType = "entire";
    listing.maxGuests = 4;
    listing.bedroomCount = 1;
    listing.bathroomCount = 1;
    listing.hostLanguages = ["lang_es"];
    state.beds.push({
      id: `bed_${listing.id}_double`,
      listingId: listing.id,
      bedType: "double",
      quantity: 1,
      sectorId: null,
    });
  }
  if (item.image) {
    state.photos.push({
      id: `pho_${listing.id}_hero`,
      listingId: listing.id,
      path: item.image,
      sort: 1,
      kind: "hero",
      heroRank: 1,
      sectorId: null,
      promoText: null,
    });
  }
  state.providers.push(provider);
  state.listings.push(listing);
}

function uniqueEmail(state: PortalState, email: string, slug: string): string {
  if (!state.profiles.some((row) => row.email.toLowerCase() === email.toLowerCase())) return email;
  return `${slug}@local`;
}

function mapPropertyType(categories: string[]): string {
  const joined = categories.join(" ").toLowerCase();
  if (joined.includes("caba")) return "cabin";
  if (joined.includes("casa")) return "house";
  if (joined.includes("hostel") || joined.includes("dormi")) return "hostel";
  if (joined.includes("camping")) return "camping";
  if (joined.includes("hoster") || joined.includes("apart")) return "apartment_hotel";
  if (joined.includes("depart")) return "apartment";
  return "cabin";
}
