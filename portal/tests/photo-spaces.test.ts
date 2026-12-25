import { describe, expect, it } from "vitest";
import { PROVIDER_A, createTestApp } from "./helpers";

describe("optional empty photo spaces", () => {
  it("omits suggested spaces that have no photos from the public tour", async () => {
    const { app } = await createTestApp();
    const session = await app.auth.signIn(PROVIDER_A.email, PROVIDER_A.password);
    await app.auth.changePassword(session.token, PROVIDER_A.password, "NuevaClaveA1!");
    const listing = await app.listings.getOwnListing(session.token);

    const kitchen = await app.listings.addSector(session.token, listing.providerId, {
      sectorType: "kitchen",
      label: "Cocina / Comedor",
    });
    await app.listings.addPhoto(session.token, listing.providerId, {
      kind: "sector",
      path: "kitchen.jpg",
      sectorId: kitchen.id,
    });
    await app.listings.addSector(session.token, listing.providerId, {
      sectorType: "bathroom",
      label: "Baño",
    });
    const bedroom = await app.listings.addSector(session.token, listing.providerId, {
      sectorType: "bedroom",
      label: "Dormitorio 1",
      bedNote: "1 cama matrimonial",
    });
    await app.listings.addPhoto(session.token, listing.providerId, {
      kind: "sector",
      path: "bed-1.jpg",
      sectorId: bedroom.id,
    });

    const tour = await app.listings.publicPhotoTour("amaike");
    const labels = tour.map((group) => group.label);
    expect(labels).toContain("Cocina / Comedor");
    expect(labels).toContain("Dormitorio 1");
    expect(labels).not.toContain("Baño");
    expect(labels).not.toContain("Exteriores / Vistas");
    const bedGroup = tour.find((group) => group.label === "Dormitorio 1");
    expect(bedGroup?.bedNote).toBe("1 cama matrimonial");
  });
});
