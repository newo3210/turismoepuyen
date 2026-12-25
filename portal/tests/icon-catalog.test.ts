import { describe, expect, it } from "vitest";
import { PROVIDER_A, createTestApp } from "./helpers";
import { catalogForRubro } from "../src/catalog/listing-taxonomy";

describe("icon catalog selection", () => {
  it("persists selected catalog ids and groups them on the public listing", async () => {
    const { app } = await createTestApp();
    const picker = catalogForRubro("stay");
    expect(picker.every((item) => item.iconKey && item.group)).toBe(true);

    const session = await app.auth.signIn(PROVIDER_A.email, PROVIDER_A.password);
    await app.auth.changePassword(session.token, PROVIDER_A.password, "NuevaClaveA1!");
    const listing = await app.listings.getOwnListing(session.token);
    await app.listings.save(session.token, listing.providerId, {
      title: "Amaike",
      rubro: "stay",
      propertyType: "cabin",
      placeType: "entire",
      description: "Cabaña con wifi",
      amenityIds: ["wifi", "heating_wood"],
      offeringIds: ["breakfast"],
    });

    const published = await app.listings.getPublicBySlug("amaike");
    expect(published?.amenityIds).toEqual(expect.arrayContaining(["wifi", "heating_wood"]));
    const groups = published?.amenityGroups ?? [];
    expect(groups.some((group) => group.items.some((item) => item.id === "wifi"))).toBe(true);

    const hits = await app.search.searchDirectory({
      rubro: "stay",
      amenityIds: ["wifi"],
    });
    expect(hits.some((hit) => hit.slug === "amaike")).toBe(true);
  });

  it("rejects unknown catalog ids", async () => {
    const { app } = await createTestApp();
    const session = await app.auth.signIn(PROVIDER_A.email, PROVIDER_A.password);
    await app.auth.changePassword(session.token, PROVIDER_A.password, "NuevaClaveA1!");
    const listing = await app.listings.getOwnListing(session.token);
    await expect(
      app.listings.save(session.token, listing.providerId, {
        title: "Amaike",
        rubro: "stay",
        propertyType: "cabin",
        placeType: "entire",
        amenityIds: ["not-a-real-amenity"],
      }),
    ).rejects.toThrow(/catalog/i);
  });
});
