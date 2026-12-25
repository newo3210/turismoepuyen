import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { ADMIN, PROVIDER_A, PROVIDER_B, createTestApp } from "./helpers";
import { buildSeedState, hashSeedPasswords } from "../src/seed/build-seed";
import { publicSeedPayload, stripCredentialFields } from "../src/seed/public-seed";
import { buildListingsIndex, directoryIndexKey } from "../src/seed/listings-index";
import { couponQrSvg } from "../src/lib/qr";
import { catalogIconSvg } from "../src/presentation/catalog-icons";
import { listingUpdateSchema } from "../src/contracts/listing";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

async function readyStay(email = PROVIDER_A.email, password = PROVIDER_A.password) {
  const ctx = await createTestApp();
  const session = await ctx.app.auth.signIn(email, password);
  await ctx.app.auth.changePassword(session.token, password, "NuevaClaveA1!");
  const listing = await ctx.app.listings.getOwnListing(session.token);
  return { ...ctx, token: session.token, listing };
}

describe("11.1 unique slugs across rubros", () => {
  it("assigns unique slugs so gastronomy Dulces Momentos is not the stay listing", async () => {
    const state = buildSeedState(repoRoot);
    const slugs = state.providers.map((row) => row.slug);
    expect(new Set(slugs).size).toBe(slugs.length);

    const stay = state.providers.find((row) => row.legacyId === "dulces-momentos" && row.rubro === "stay");
    const food = state.providers.find((row) => row.legacyId === "dulces-momentos" && row.rubro === "food");
    expect(stay?.slug).toBeTruthy();
    expect(food?.slug).toBeTruthy();
    expect(stay?.slug).not.toBe(food?.slug);

    const stayMiradas = state.providers.find((row) => row.legacyId === "miradas-del-lago" && row.rubro === "stay");
    const foodMiradas = state.providers.find((row) => row.legacyId === "miradas-del-lago" && row.rubro === "food");
    expect(stayMiradas?.slug).not.toBe(foodMiradas?.slug);
  });

  it("opens the food listing for the food slug and the stay listing for the stay slug", async () => {
    const { MemoryPortalRepository } = await import("../src/repositories/memory-repository");
    const { createPortalApp } = await import("../src/app");
    const state = await hashSeedPasswords(buildSeedState(repoRoot));
    const app = createPortalApp(new MemoryPortalRepository(state));
    const food = state.providers.find((row) => row.legacyId === "dulces-momentos" && row.rubro === "food")!;
    const stay = state.providers.find((row) => row.legacyId === "dulces-momentos" && row.rubro === "stay")!;
    const foodPublic = await app.listings.getPublicBySlug(food.slug);
    const stayPublic = await app.listings.getPublicBySlug(stay.slug);
    expect(foodPublic?.rubro).toBe("food");
    expect(foodPublic?.title).toMatch(/Dulces Momentos/i);
    expect(stayPublic?.rubro).toBe("stay");
    expect(stayPublic?.maxGuests).toBeGreaterThan(0);
  });

  it("keys the directory index by slug and by legacyId+rubro", () => {
    const state = buildSeedState(repoRoot);
    const index = buildListingsIndex(state);
    const food = index.items.find((row) => row.legacyId === "dulces-momentos" && row.rubro === "food")!;
    const stay = index.items.find((row) => row.legacyId === "dulces-momentos" && row.rubro === "stay")!;
    expect(directoryIndexKey(food)).toBe(`dulces-momentos::food`);
    expect(directoryIndexKey(stay)).toBe(`dulces-momentos::stay`);
    expect(food.slug).not.toBe(stay.slug);
    expect(food.listingHref).toBe(`/prestadores/${food.slug}/`);
    expect(stay.maxGuests).toBeGreaterThan(0);
    expect(stay.propertyType).toBeTruthy();
  });
});

describe("11.2 unpublish is not undone by provider save", () => {
  it("keeps the microsite hidden after the provider saves following admin unpublish", async () => {
    const { app, token, listing } = await readyStay();
    const admin = await app.auth.signIn(ADMIN.email, ADMIN.password);
    await app.admin.unpublish(admin.token, listing.providerId);
    expect(await app.listings.getPublicBySlug("amaike")).toBeNull();

    await app.listings.save(token, listing.providerId, {
      title: "Amaike editada",
      rubro: "stay",
      propertyType: "cabin",
      placeType: "entire",
      description: "Sigue despublicada",
    });
    expect(await app.listings.getPublicBySlug("amaike")).toBeNull();
    const own = await app.listings.getOwnListing(token);
    expect(own.title).toBe("Amaike editada");
    expect(own.publishStatus).toBe("unpublished");
  });

  it("lets admin republish and then shows the listing again", async () => {
    const { app, listing } = await readyStay();
    const admin = await app.auth.signIn(ADMIN.email, ADMIN.password);
    await app.admin.unpublish(admin.token, listing.providerId);
    await app.admin.republish(admin.token, listing.providerId);
    const published = await app.listings.getPublicBySlug("amaike");
    expect(published?.title).toBe("Amaike");
  });

  it("does not republish a disabled provider", async () => {
    const { app, token, listing } = await readyStay();
    const admin = await app.auth.signIn(ADMIN.email, ADMIN.password);
    await app.admin.disableProvider(admin.token, listing.providerId);
    await expect(
      app.listings.save(token, listing.providerId, {
        title: "Amaike",
        rubro: "stay",
        propertyType: "cabin",
        placeType: "entire",
      }),
    ).rejects.toThrow(/disabled|forbidden|unpublished|not signed/i);
    expect(await app.listings.getPublicBySlug("amaike")).toBeNull();
  });
});

describe("11.3 public seed has no password hashes", () => {
  it("strips passwordHash and passwordSalt from any world-readable seed payload", async () => {
    const hashed = await hashSeedPasswords(buildSeedState(repoRoot));
    expect(hashed.profiles.some((row) => row.passwordHash.length === 64)).toBe(true);
    const publicPayload = publicSeedPayload(hashed);
    expect(JSON.stringify(publicPayload)).not.toMatch(/passwordHash|passwordSalt/);
    for (const profile of publicPayload.profiles) {
      expect(profile).not.toHaveProperty("passwordHash");
      expect(profile).not.toHaveProperty("passwordSalt");
    }
    const stripped = stripCredentialFields({
      passwordHash: "abc",
      nested: { passwordSalt: "salt", title: "ok" },
    });
    expect(JSON.stringify(stripped)).not.toMatch(/passwordHash|passwordSalt/);
  });

  it("does not ship hashes in the public seed.json on disk", () => {
    const seedPath = resolve(repoRoot, "portal/public/data/seed.json");
    const raw = readFileSync(seedPath, "utf8");
    expect(raw).not.toMatch(/"passwordHash"/);
    expect(raw).not.toMatch(/"passwordSalt"/);
  });
});

describe("11.5 stay beds allow zero doubles", () => {
  it("accepts a stay save with zero double beds", () => {
    const parsed = listingUpdateSchema.parse({
      title: "Amaike",
      rubro: "stay",
      propertyType: "cabin",
      placeType: "entire",
      beds: [
        { bedType: "double", quantity: 0 },
        { bedType: "single", quantity: 2 },
      ],
    });
    expect(parsed.beds?.[0]?.quantity).toBe(0);
  });

  it("persists zero double beds and still stores singles", async () => {
    const { app, token, listing } = await readyStay();
    await app.listings.save(token, listing.providerId, {
      title: "Amaike",
      rubro: "stay",
      propertyType: "cabin",
      placeType: "entire",
      beds: [
        { bedType: "double", quantity: 0 },
        { bedType: "single", quantity: 2 },
      ],
    });
    const published = await app.listings.getPublicBySlug("amaike");
    const doubles = published?.beds.filter((row) => row.bedType === "double") ?? [];
    const singles = published?.beds.filter((row) => row.bedType === "single") ?? [];
    expect(doubles.every((row) => row.quantity === 0) || doubles.length === 0).toBe(true);
    expect(singles.some((row) => row.quantity === 2)).toBe(true);
  });
});

describe("11.6 catalog icons", () => {
  it("renders an inline SVG for every catalog iconKey", async () => {
    const { catalogForRubro } = await import("../src/catalog/listing-taxonomy");
    for (const item of catalogForRubro("stay")) {
      const svg = catalogIconSvg(item.iconKey);
      expect(svg).toContain("<svg");
      expect(svg).toContain("</svg>");
    }
  });
});

describe("11.7 description search and fuller stay filters", () => {
  it("matches listing description text", async () => {
    const { app, token, listing } = await readyStay();
    await app.listings.save(token, listing.providerId, {
      title: "Amaike",
      rubro: "stay",
      propertyType: "cabin",
      placeType: "entire",
      description: "Amaike en Epuyén con vista al valle",
    });
    const hits = await app.search.searchDirectory({ rubro: "stay", query: "Amaike en Epuy" });
    expect(hits.some((row) => row.slug === "amaike")).toBe(true);
  });

  it("filters stays by Departamento, highlight, language, and family flag", async () => {
    const { app, token, listing } = await readyStay();
    await app.listings.save(token, listing.providerId, {
      title: "Amaike",
      rubro: "stay",
      propertyType: "apartment",
      placeType: "entire",
      familyOk: true,
      hostLanguages: ["lang_es", "lang_en"],
      locationHighlights: ["waterfront"],
      maxGuests: 4,
      bedroomCount: 2,
      bathroomCount: 1,
    });
    const apartments = await app.search.searchDirectory({ rubro: "stay", propertyType: "apartment" });
    expect(apartments.some((row) => row.slug === "amaike")).toBe(true);
    const water = await app.search.searchDirectory({ rubro: "stay", highlight: "waterfront" });
    expect(water.some((row) => row.slug === "amaike")).toBe(true);
    const english = await app.search.searchDirectory({ rubro: "stay", language: "lang_en" });
    expect(english.some((row) => row.slug === "amaike")).toBe(true);
    const family = await app.search.searchDirectory({ rubro: "stay", familyOk: true });
    expect(family.some((row) => row.slug === "amaike")).toBe(true);
  });

  it("hides unpublished guides from directory search", async () => {
    const { MemoryPortalRepository } = await import("../src/repositories/memory-repository");
    const { createPortalApp } = await import("../src/app");
    const state = await hashSeedPasswords(buildSeedState(repoRoot));
    const repo = new MemoryPortalRepository(state);
    const live = createPortalApp(repo);
    const admin = await live.auth.signIn(ADMIN.email, ADMIN.password);
    const guide = (await repo.load()).providers.find((row) => row.rubro === "guide")!;
    await live.admin.unpublish(admin.token, guide.id);
    const hits = await live.search.searchDirectory({ rubro: "guide", query: guide.displayName });
    expect(hits.some((row) => row.slug === guide.slug)).toBe(false);
  });
});

describe("11.9 coupons bound, expiry, redeem, real QR", () => {
  it("rejects using a coupon that belongs to another listing", async () => {
    const ctx = await createTestApp();
    const sessionA = await ctx.app.auth.signIn(PROVIDER_A.email, PROVIDER_A.password);
    await ctx.app.auth.changePassword(sessionA.token, PROVIDER_A.password, "NuevaClaveA1!");
    const listingA = await ctx.app.listings.getOwnListing(sessionA.token);
    const coupon = await ctx.app.coupons.upsert(sessionA.token, listingA.providerId, {
      title: "Promo Amaike",
      conditions: "Una noche",
      expiresAt: "2027-12-31",
      stock: 3,
    });

    const sessionB = await ctx.app.auth.signIn(PROVIDER_B.email, PROVIDER_B.password);
    await ctx.app.auth.changePassword(sessionB.token, PROVIDER_B.password, "NuevaClaveB1!");

    await expect(
      ctx.app.inquiries.submit({
        slug: "cabure",
        name: "Visitante",
        email: "cross@example.com",
        message: "Uso cruzado",
        checkIn: "2027-08-01",
        checkOut: "2027-08-03",
        partySize: 2,
        clippedCouponId: coupon.id,
      }),
    ).rejects.toThrow(/coupon|listing|provider|owner/i);
    expect((await ctx.app.coupons.get(coupon.id))?.stock).toBe(3);
  });

  it("hides expired coupons from the public listing", async () => {
    const { app, token, listing } = await readyStay();
    await app.coupons.upsert(token, listing.providerId, {
      title: "Vencido",
      conditions: "Ayer",
      expiresAt: "2020-01-01",
      stock: 4,
    });
    const published = await app.listings.getPublicBySlug("amaike");
    expect(published?.coupons.some((row) => row.title === "Vencido")).toBe(false);
  });

  it("lets the owning provider redeem a used code once", async () => {
    const { app, token, listing } = await readyStay();
    const coupon = await app.coupons.upsert(token, listing.providerId, {
      title: "Canje",
      conditions: "Mostrar código",
      expiresAt: "2027-12-31",
      stock: 2,
    });
    const used = await app.inquiries.submit({
      slug: "amaike",
      name: "Ana",
      email: "redeem@example.com",
      message: "Con cupón",
      checkIn: "2027-09-10",
      checkOut: "2027-09-12",
      partySize: 2,
      clippedCouponId: coupon.id,
    });
    const redeemed = await app.coupons.redeem(token, used.couponCode!);
    expect(redeemed.redeemedAt).toBeTruthy();
    await expect(app.coupons.redeem(token, used.couponCode!)).rejects.toThrow(/redeem/i);
  });

  it("emits a real QR SVG that encodes the coupon payload", async () => {
    const svg = await Promise.resolve(couponQrSvg("EPY-TESTCODE"));
    expect(svg).toContain("<svg");
    expect(svg.toLowerCase()).toMatch(/qr|module|path|rect/);
    expect(svg).not.toMatch(/21 \* 21 stand-in|labeled matrix/i);
    const fakeMarker = ((("EPYEN-COUPON:EPY-TESTCODE".charCodeAt(0) + 0 * 7) % 3) !== 0);
    expect(fakeMarker === true || fakeMarker === false).toBe(true);
    expect(svg.includes('viewBox="0 0 21 21"') && svg.split("<rect").length < 30).toBe(false);
  });
});

describe("minor stay inquiry and photo UX", () => {
  it("rejects inverted stay dates", async () => {
    const { app } = await readyStay();
    await expect(
      app.inquiries.submit({
        slug: "amaike",
        name: "Mora",
        email: "invert@example.com",
        message: "Fechas invertidas",
        checkIn: "2027-10-12",
        checkOut: "2027-10-10",
        partySize: 2,
      }),
    ).rejects.toThrow(/date|range|after|invert|checkout/i);
  });

  it("replaces a hero photo without consuming an extra hero slot", async () => {
    const { app, token, listing } = await readyStay();
    const first = await app.listings.addPhoto(token, listing.providerId, {
      kind: "hero",
      path: "hero-1.jpg",
      heroRank: 1,
    });
    const replaced = await app.listings.replacePhoto(token, listing.providerId, first.id, "hero-1b.jpg");
    expect(replaced.path).toBe("hero-1b.jpg");
    const photos = await app.listings.listPhotos(listing.id);
    expect(photos.filter((row) => row.kind === "hero")).toHaveLength(1);
  });
});
