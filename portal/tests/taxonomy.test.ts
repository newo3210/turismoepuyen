import { describe, expect, it } from "vitest";
import {
  PHOTO_LIMITS,
  STAY_AMENITY_GROUPS,
  SUGGESTED_PHOTO_SPACES,
  catalogForRubro,
  findCatalogItem,
  isStayOnlyField,
} from "../src/catalog/listing-taxonomy";
import { listingUpdateSchema } from "../src/contracts/listing";

describe("listing taxonomy catalog", () => {
  it("ships first-party ids, Spanish labels, and icon keys", () => {
    const wifi = findCatalogItem("wifi");
    expect(wifi).toBeTruthy();
    expect(wifi?.label).toBe("Wifi");
    expect(wifi?.iconKey).toBeTruthy();
    expect(STAY_AMENITY_GROUPS.length).toBeGreaterThan(4);
    expect(SUGGESTED_PHOTO_SPACES.map((space) => space.label)).toEqual([
      "Living / Estar",
      "Cocina / Comedor",
      "Dormitorio",
      "Baño",
      "Exteriores / Vistas",
      "Zonas comunes / Extras",
    ]);
  });

  it("exposes a reduced catalog for non-stay rubros", () => {
    const food = catalogForRubro("food").map((item) => item.id);
    expect(food).toContain("wifi");
    expect(food).not.toContain("full_kitchen");
    expect(isStayOnlyField("bedroomCount")).toBe(true);
    expect(isStayOnlyField("title")).toBe(false);
  });

  it("rejects a stay save without property type", () => {
    const parsed = listingUpdateSchema.safeParse({
      title: "Cabaña demo",
      rubro: "stay",
      description: "Vista al lago",
    });
    expect(parsed.success).toBe(false);
  });

  it("declares photo caps from design.md", () => {
    expect(PHOTO_LIMITS.hero).toBe(5);
    expect(PHOTO_LIMITS.sectors).toBe(8);
    expect(PHOTO_LIMITS.photosPerSector).toBe(6);
    expect(PHOTO_LIMITS.banners).toBe(3);
    expect(PHOTO_LIMITS.avatar).toBe(1);
  });
});
