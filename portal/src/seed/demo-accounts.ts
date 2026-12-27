import type { Listing, PortalState, Provider, Profile } from "../contracts/types";
import { newId } from "../lib/ids";
import { blankListing } from "../services/admin-service";
import { withPassword } from "../services/auth-service";
import { emptyState } from "../repositories/portal-repository";

// Demo accounts for unit tests - admin plus two stay providers.
export async function buildDemoAccountState(): Promise<PortalState> {
  const state = emptyState();
  const admin = await withPassword(
    {
      id: "usr_admin",
      email: "turismo@local",
      passwordHash: "",
      passwordSalt: "",
      role: "admin",
      status: "active",
      mustChangePassword: false,
      displayName: "Dirección de Turismo",
      providerId: null,
      lastConnectedAt: null,
    },
    "AdminDemo2026!",
  );
  state.profiles.push(admin);
  await addStay(state, "amaike", "Amaike", "amaike@local", "CambioDemo2026!");
  await addStay(state, "cabure", "Cabure", "cabure@local", "CambioDemo2026!");
  return state;
}

async function addStay(state: PortalState, slug: string, name: string, email: string, password: string) {
  const providerId = newId("prv");
  const profileId = newId("usr");
  const profile: Profile = await withPassword(
    {
      id: profileId,
      email,
      passwordHash: "",
      passwordSalt: "",
      role: "provider",
      status: "active",
      mustChangePassword: true,
      displayName: name,
      providerId,
      lastConnectedAt: null,
    },
    password,
  );
  const provider: Provider = {
    id: providerId,
    slug,
    rubro: "stay",
    legacyId: slug,
    profileId,
    status: "active",
    publishStatus: "published",
    displayName: name,
    adminUnpublished: false,
  };
  const listing: Listing = blankListing(providerId, name, "stay");
  listing.publishStatus = "published";
  listing.zone = "El Pedregoso";
  listing.description = `${name} en Epuyén`;
  state.profiles.push(profile);
  state.providers.push(provider);
  state.listings.push(listing);
}
