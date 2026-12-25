import { describe, expect, it } from "vitest";
import { PROVIDER_A, createTestApp } from "./helpers";
import { directorySearchSchema, stayFilterLevels } from "../src/contracts/search";

describe("two-level stay filters", () => {
  it("exposes property/place type first, then attributes", () => {
    expect(stayFilterLevels.level1).toEqual(["propertyType", "placeType"]);
    expect(stayFilterLevels.level2).toEqual(
      expect.arrayContaining([
        "maxGuests",
        "bedrooms",
        "beds",
        "bathrooms",
        "pets",
        "language",
        "highlights",
        "amenities",
        "dates",
        "price",
      ]),
    );
    const food = directorySearchSchema.parse({ rubro: "food", query: "lago" });
    expect(food.bedroomCount).toBeUndefined();
  });

  it("filters published stays by cabin, amenity, guests, and free dates", async () => {
    const { app } = await createTestApp();
    const session = await app.auth.signIn(PROVIDER_A.email, PROVIDER_A.password);
    await app.auth.changePassword(session.token, PROVIDER_A.password, "NuevaClaveA1!");
    const listing = await app.listings.getOwnListing(session.token);
    await app.listings.save(session.token, listing.providerId, {
      title: "Amaike",
      rubro: "stay",
      propertyType: "cabin",
      placeType: "entire",
      maxGuests: 4,
      bedroomCount: 2,
      bathroomCount: 1,
      pets: true,
      amenityIds: ["wifi"],
      approximatePriceText: "45000",
      description: "Cabaña en El Pedregoso",
    });
    await app.stays.setUnavailable(session.token, listing.providerId, ["2027-07-10"]);

    const cabins = await app.search.searchDirectory({ rubro: "stay", propertyType: "cabin" });
    expect(cabins.every((row) => row.propertyType === "cabin")).toBe(true);

    const wifi = await app.search.searchDirectory({ rubro: "stay", amenityIds: ["wifi"] });
    expect(wifi.some((row) => row.slug === "amaike")).toBe(true);

    const guests = await app.search.searchDirectory({ rubro: "stay", minGuests: 5 });
    expect(guests.some((row) => row.slug === "amaike")).toBe(false);

    const dates = await app.search.searchDirectory({
      rubro: "stay",
      checkIn: "2027-07-10",
      checkOut: "2027-07-12",
    });
    expect(dates.some((row) => row.slug === "amaike")).toBe(false);

    const unpublished = await app.search.searchDirectory({ rubro: "stay", query: "Amaike" });
    expect(unpublished[0]?.listingHref).toBe("/prestadores/amaike/");
  });
});
