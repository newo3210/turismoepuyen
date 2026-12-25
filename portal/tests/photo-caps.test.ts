import { describe, expect, it } from "vitest";
import { PROVIDER_A, createTestApp } from "./helpers";

async function readyProvider() {
  const ctx = await createTestApp();
  const session = await ctx.app.auth.signIn(PROVIDER_A.email, PROVIDER_A.password);
  await ctx.app.auth.changePassword(session.token, PROVIDER_A.password, "NuevaClaveA1!");
  const listing = await ctx.app.listings.getOwnListing(session.token);
  return { ...ctx, token: session.token, listing };
}

describe("photo caps", () => {
  it("rejects a sixth hero photo", async () => {
    const { app, token, listing } = await readyProvider();
    for (let i = 1; i <= 5; i += 1) {
      await app.listings.addPhoto(token, listing.providerId, {
        kind: "hero",
        path: `hero-${i}.jpg`,
        heroRank: i,
      });
    }
    await expect(
      app.listings.addPhoto(token, listing.providerId, {
        kind: "hero",
        path: "hero-6.jpg",
        heroRank: 6,
      }),
    ).rejects.toThrow(/hero|cap|limit/i);
  });

  it("rejects a seventh photo in one sector and keeps hero counts separate", async () => {
    const { app, token, listing } = await readyProvider();
    const sector = await app.listings.addSector(token, listing.providerId, {
      sectorType: "kitchen",
      label: "Cocina / Comedor",
    });
    for (let i = 1; i <= 6; i += 1) {
      await app.listings.addPhoto(token, listing.providerId, {
        kind: "sector",
        path: `kitchen-${i}.jpg`,
        sectorId: sector.id,
      });
    }
    await expect(
      app.listings.addPhoto(token, listing.providerId, {
        kind: "sector",
        path: "kitchen-7.jpg",
        sectorId: sector.id,
      }),
    ).rejects.toThrow(/sector|cap|limit/i);

    await app.listings.addPhoto(token, listing.providerId, {
      kind: "hero",
      path: "hero-1.jpg",
      heroRank: 1,
    });
    const photos = await app.listings.listPhotos(listing.id);
    expect(photos.filter((photo) => photo.kind === "sector")).toHaveLength(6);
    expect(photos.filter((photo) => photo.kind === "hero")).toHaveLength(1);
  });

  it("rejects a fourth banner and a second avatar", async () => {
    const { app, token, listing } = await readyProvider();
    for (let i = 1; i <= 3; i += 1) {
      await app.listings.addPhoto(token, listing.providerId, {
        kind: "banner",
        path: `banner-${i}.jpg`,
      });
    }
    await expect(
      app.listings.addPhoto(token, listing.providerId, {
        kind: "banner",
        path: "banner-4.jpg",
      }),
    ).rejects.toThrow(/banner|cap|limit/i);

    await app.listings.setAvatar(token, listing.providerId, { path: "avatar.jpg" });
    await expect(
      app.listings.setAvatar(token, listing.providerId, { path: "avatar-2.jpg" }),
    ).rejects.toThrow(/avatar|cap|limit/i);
  });
});
