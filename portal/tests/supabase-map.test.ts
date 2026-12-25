import { describe, expect, it } from "vitest";
import { listingRow, mapListing, mapProvider } from "../src/repositories/supabase-map";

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
    });
    expect(listing.publishStatus).toBe("published");
    expect(listing.amenityIds).toEqual(["wifi"]);
    expect(listingRow(listing).provider_id).toBe("prv_amaike");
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
});
