import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { buildSeedState } from "../src/seed/build-seed";
import { fillDemoListings, listDemoPhotos } from "../src/seed/fill-demo-listings";
import { rankRubro } from "../src/services/ranking-service";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

// Demo fill coverage - every provider gets a reviewable ficha and activity signals.
describe("demo listing fill", () => {
  it("fills every provider with photos, ficha fields, and varied rank inputs", () => {
    const photos = listDemoPhotos(repoRoot);
    const state = fillDemoListings(buildSeedState(repoRoot), photos, new Date("2026-12-25T18:00:00.000Z"));
    expect(photos.length).toBeGreaterThan(20);
    expect(state.listings).toHaveLength(61);
    for (const listing of state.listings) {
      const heroes = state.photos.filter((photo) => photo.listingId === listing.id && photo.kind === "hero");
      expect(heroes.length).toBe(5);
      expect(heroes.every((photo) => existsSync(resolve(repoRoot, "mirror" + photo.path)))).toBe(true);
      expect(listing.description.startsWith("Datos de prueba.")).toBe(true);
      expect(listing.description.length).toBeGreaterThanOrEqual(40);
      expect(listing.approximatePriceText).toMatch(/^ARS /);
      expect(listing.amenityIds.length).toBeGreaterThan(0);
      expect(listing.contentUpdatedAt).toBeTruthy();
    }
    const stayGuests = new Set(
      state.listings.filter((listing) => listing.maxGuests).map((listing) => listing.maxGuests),
    );
    expect(stayGuests.size).toBeGreaterThan(1);
    const stayScores = new Set(rankRubro(state, "stay", new Date("2026-12-25T18:00:00.000Z")).map((row) => row.rankScore));
    expect(stayScores.size).toBeGreaterThan(3);
    expect(state.providers.map((row) => row.id)).toEqual(buildSeedState(repoRoot).providers.map((row) => row.id));
  });
});
