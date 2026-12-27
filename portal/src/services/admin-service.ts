import { createProviderSchema } from "../contracts/auth";
import type { Listing, PortalState, Provider, Rubro } from "../contracts/types";
import { newId, slugify, uniqueProviderSlug } from "../lib/ids";
import type { PortalRepository } from "../repositories/portal-repository";
import { requireAdmin } from "./session";
import { withPassword } from "./auth-service";

// Admin service - provision accounts, disable, unpublish, export leads.
export class AdminService {
  constructor(private readonly repo: PortalRepository) {}

  async listProviders(token: string) {
    const state = await this.repo.load();
    requireAdmin(state, token);
    return state.providers.map((provider) => {
      const profile = state.profiles.find((row) => row.id === provider.profileId);
      return {
        id: provider.id,
        email: profile?.email ?? "",
        displayName: provider.displayName,
        rubro: provider.rubro,
        status: provider.status,
        publishStatus: provider.publishStatus,
        slug: provider.slug,
      };
    });
  }

  async createProvider(token: string, input: unknown) {
    const state = await this.repo.load();
    requireAdmin(state, token);
    const parsed = createProviderSchema.parse(input);
    if (this.repo.createProviderAccount) {
      await this.repo.createProviderAccount({
        email: parsed.email,
        displayName: parsed.displayName,
        rubro: parsed.rubro,
        temporaryPassword: parsed.temporaryPassword,
        slug: parsed.slug,
      });
      return {
        id: "",
        slug: parsed.slug ?? "",
        rubro: parsed.rubro,
        legacyId: "",
        profileId: "",
        status: "active" as const,
        publishStatus: "unpublished" as const,
        displayName: parsed.displayName,
        adminUnpublished: false,
        mustChangePassword: true,
        email: parsed.email,
      };
    }
    if (state.profiles.some((row) => row.email.toLowerCase() === parsed.email.toLowerCase())) {
      throw new Error("Email already exists");
    }
    const providerId = newId("prv");
    const profileId = newId("usr");
    const slug = uniqueProviderSlug(
      parsed.slug ?? slugify(parsed.displayName),
      parsed.rubro,
      state.providers.map((row) => row.slug),
    );
    const profile = await withPassword(
      {
        id: profileId,
        email: parsed.email,
        passwordHash: "",
        passwordSalt: "",
        role: "provider",
        status: "active",
        mustChangePassword: true,
        displayName: parsed.displayName,
        providerId,
      },
      parsed.temporaryPassword,
    );
    const provider: Provider = {
      id: providerId,
      slug,
      rubro: parsed.rubro,
      legacyId: slug,
      profileId,
      status: "active",
      publishStatus: "unpublished",
      displayName: parsed.displayName,
      adminUnpublished: false,
    };
    state.profiles.push(profile);
    state.providers.push(provider);
    state.listings.push(blankListing(providerId, parsed.displayName, parsed.rubro));
    await this.repo.save(state);
    return { ...provider, mustChangePassword: true, email: parsed.email };
  }

  async disableProvider(token: string, providerId: string) {
    const state = await this.repo.load();
    requireAdmin(state, token);
    const provider = state.providers.find((row) => row.id === providerId);
    if (!provider) throw new Error("Provider not found");
    provider.status = "disabled";
    provider.publishStatus = "unpublished";
    provider.adminUnpublished = true;
    const profile = state.profiles.find((row) => row.id === provider.profileId);
    if (profile) profile.status = "disabled";
    const listing = state.listings.find((row) => row.providerId === providerId);
    if (listing) listing.publishStatus = "unpublished";
    await this.repo.save(state);
    if (this.repo.setProviderAccountStatus) await this.repo.setProviderAccountStatus(providerId, "disabled");
  }

  async enableProvider(token: string, providerId: string) {
    const state = await this.repo.load();
    requireAdmin(state, token);
    const provider = state.providers.find((row) => row.id === providerId);
    if (!provider) throw new Error("Provider not found");
    provider.status = "active";
    const profile = state.profiles.find((row) => row.id === provider.profileId);
    if (profile) profile.status = "active";
    await this.repo.save(state);
    if (this.repo.setProviderAccountStatus) await this.repo.setProviderAccountStatus(providerId, "active");
  }

  async resetPassword(token: string, providerId: string, temporaryPassword: string) {
    const state = await this.repo.load();
    requireAdmin(state, token);
    const provider = state.providers.find((row) => row.id === providerId);
    if (!provider) throw new Error("Provider not found");
    const profile = state.profiles.find((row) => row.id === provider.profileId);
    if (!profile) throw new Error("Profile not found");
    if (this.repo.resetProviderPassword) {
      await this.repo.resetProviderPassword(providerId, temporaryPassword);
      return;
    }
    await withPassword(profile, temporaryPassword);
    profile.mustChangePassword = true;
    await this.repo.save(state);
  }

  async unpublish(token: string, providerId: string) {
    const state = await this.repo.load();
    requireAdmin(state, token);
    const provider = state.providers.find((row) => row.id === providerId);
    if (!provider) throw new Error("Provider notFound");
    provider.publishStatus = "unpublished";
    provider.adminUnpublished = true;
    const listing = state.listings.find((row) => row.providerId === providerId);
    if (listing) listing.publishStatus = "unpublished";
    await this.repo.save(state);
  }

  async republish(token: string, providerId: string) {
    const state = await this.repo.load();
    requireAdmin(state, token);
    const provider = state.providers.find((row) => row.id === providerId);
    if (!provider) throw new Error("Provider not found");
    if (provider.status === "disabled") throw new Error("Disabled providers cannot be republished");
    provider.publishStatus = "published";
    provider.adminUnpublished = false;
    const listing = state.listings.find((row) => row.providerId === providerId);
    if (listing) listing.publishStatus = "published";
    await this.repo.save(state);
  }

  async exportLeads(token: string) {
    const state = await this.repo.load();
    requireAdmin(state, token);
    const rows = [
      ...state.inquiries.map((inquiry) => {
        const provider = state.providers.find((row) => row.id === inquiry.providerId);
        return {
          email: inquiry.email,
          provider: provider?.displayName ?? inquiry.providerId,
          source: inquiry.checkIn ? "stay request" : "inquiry",
          timestamp: inquiry.createdAt,
        };
      }),
      ...state.claims.map((claim) => {
        const coupon = state.coupons.find((row) => row.id === claim.couponId);
        const provider = state.providers.find((row) => row.id === coupon?.providerId);
        return {
          email: claim.email,
          provider: provider?.displayName ?? "",
          source: "coupon",
          timestamp: claim.createdAt,
        };
      }),
    ];
    const header = "email,provider,source,timestamp";
    const body = rows.map((row) => [row.email, row.provider, row.source, row.timestamp].join(",")).join("\n");
    return `${header}\n${body}`;
  }
}

// Blank listing - created with a new provider account.
export function blankListing(providerId: string, title: string, rubro: Rubro): Listing {
  return {
    id: newId("lst"),
    providerId,
    title,
    description: "",
    hostName: title,
    hostAvatarPath: null,
    hostAvatarUrl: null,
    approximatePriceText: "",
    currencyHint: "ARS",
    contactEmail: "",
    contactPhone: "",
    whatsapp: "",
    lat: null,
    lng: null,
    zone: "",
    address: "",
    propertyType: rubro === "stay" ? "cabin" : null,
    placeType: rubro === "stay" ? "entire" : null,
    maxGuests: rubro === "stay" ? 2 : null,
    bedroomCount: rubro === "stay" ? 1 : null,
    bathroomCount: rubro === "stay" ? 1 : null,
    pets: false,
    familyOk: false,
    freeCancellation: false,
    selfCheckin: false,
    hostLanguages: ["lang_es"],
    locationHighlights: [],
    amenityIds: [],
    offeringIds: [],
    amenityExtras: [],
    offeringExtras: [],
    categories: [],
    publishStatus: "unpublished",
    contentUpdatedAt: null,
  };
}

export function unusedState(_state: PortalState) {
  return _state;
}
