import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { listingRow, mapListing, mapProfile, mapProvider } from "../src/repositories/supabase-map";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

// Supabase row mapping - public listing columns round-trip to the portal snapshot.
describe("supabase map", () => {
  it("maps a published stay row and back", () => {
    const listing = mapListing({
      id: "lst_amaike",
      provider_id: "prv_amaike",
      title: "Amaike",
      description: "Cabaña",
      host_name: "Amaike",
      host_avatar_path: null,
      host_avatar_url: null,
      approximate_price_text: "Consultar tarifa",
      currency_hint: "ARS",
      contact_email: "",
      contact_phone: "",
      whatsapp: "",
      lat: -42.1,
      lng: -71.5,
      zone: "El Pedregoso",
      address: "Quetros",
      property_type: "cabin",
      place_type: "entire",
      max_guests: 4,
      bedroom_count: 1,
      bathroom_count: 1,
      pets: false,
      family_ok: true,
      free_cancellation: false,
      self_checkin: false,
      host_languages: ["lang_es"],
      location_highlights: [],
      amenity_ids: ["wifi"],
      offering_ids: ["breakfast"],
      amenity_extras: [],
      offering_extras: [],
      categories: ["Cabañas"],
      publish_status: "published",
      content_updated_at: "2026-12-20T12:00:00.000Z",
    });
    expect(listing.publishStatus).toBe("published");
    expect(listing.amenityIds).toEqual(["wifi"]);
    expect(listing.contentUpdatedAt).toBe("2026-12-20T12:00:00.000Z");
    expect(listingRow(listing).provider_id).toBe("prv_amaike");
    expect(listingRow(listing).content_updated_at).toBe("2026-12-20T12:00:00.000Z");
  });

  it("maps provider last connection without exposing password fields", () => {
    const profile = mapProfile(
      {
        id: "user-1",
        email: "amaike@local",
        role: "provider",
        status: "active",
        must_change_password: false,
        display_name: "Amaike",
        last_connected_at: "2026-12-24T09:00:00.000Z",
      },
      "prv_amaike",
    );
    expect(profile.lastConnectedAt).toBe("2026-12-24T09:00:00.000Z");
    expect(profile.passwordHash).toBe("");
  });

  it("maps provider publish flags", () => {
    const provider = mapProvider({
      id: "prv_amaike",
      slug: "amaike",
      rubro: "stay",
      legacy_id: "amaike",
      profile_id: "user-1",
      status: "active",
      publish_status: "published",
      display_name: "Amaike",
      admin_unpublished: false,
    });
    expect(provider.adminUnpublished).toBe(false);
    expect(provider.slug).toBe("amaike");
  });

  it("keeps public rank scores and contact clicks behind RPCs", () => {
    const sql = readFileSync(resolve(repoRoot, "portal/supabase/migrations/004_activity_rank.sql"), "utf8");
    expect(sql).toContain("directory_rank_scores");
    expect(sql).toContain("record_contact_click");
    expect(sql).toContain("enable row level security");
    expect(sql).not.toContain("grant select on public.contact_clicks to anon");
  });
});
