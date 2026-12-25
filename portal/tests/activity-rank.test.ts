import { describe, expect, it } from "vitest";
import { buildListingsIndex } from "../src/seed/listings-index";
import { ADMIN, PROVIDER_A, PROVIDER_B, createTestApp } from "./helpers";

// Ready provider session - demo accounts must change the temporary password first.
async function readyProvider(email: string, password: string) {
  const ctx = await createTestApp();
  const session = await ctx.app.auth.signIn(email, password);
  await ctx.app.auth.changePassword(session.token, password, "NuevaClaveRank1!");
  return { ...ctx, token: session.token };
}

describe("provider activity timestamps", () => {
  it("records provider sign-in and ignores admin sign-in", async () => {
    const { app, repo } = await createTestApp();
    await app.auth.signIn(PROVIDER_A.email, PROVIDER_A.password);
    await app.auth.signIn(ADMIN.email, ADMIN.password);
    const state = await repo.load();
    const provider = state.profiles.find((row) => row.email === PROVIDER_A.email);
    const admin = state.profiles.find((row) => row.email === ADMIN.email);
    expect(provider?.lastConnectedAt).toBeTruthy();
    expect(admin?.lastConnectedAt ?? null).toBeNull();
  });

  it("refreshes content time after a real listing save and not after an unchanged save", async () => {
    const { app, repo, token } = await readyProvider(PROVIDER_A.email, PROVIDER_A.password);
    const listing = await app.listings.getOwnListing(token);
    await app.listings.save(token, listing.providerId, {
      title: listing.title,
      rubro: "stay",
      propertyType: "cabin",
      placeType: "entire",
      approximatePriceText: "52000",
      description: listing.description,
    });
    const afterSave = await repo.load();
    const stamped = afterSave.listings.find((row) => row.id === listing.id)?.contentUpdatedAt;
    expect(stamped).toBeTruthy();

    await app.listings.save(token, listing.providerId, {
      title: listing.title,
      rubro: "stay",
      propertyType: "cabin",
      placeType: "entire",
      approximatePriceText: "52000",
      description: listing.description,
    });
    const afterRepeat = await repo.load();
    expect(afterRepeat.listings.find((row) => row.id === listing.id)?.contentUpdatedAt).toBe(stamped);
  });

  it("does not treat sign-in as a content update", async () => {
    const { repo } = await readyProvider(PROVIDER_A.email, PROVIDER_A.password);
    const state = await repo.load();
    const listing = state.listings.find((row) => row.title === "Amaike");
    expect(listing?.contentUpdatedAt ?? null).toBeNull();
  });
});

describe("directory activity ranking", () => {
  it("ranks a freshly updated provider above a stale one", async () => {
    const { app, token } = await readyProvider(PROVIDER_B.email, PROVIDER_B.password);
    const listing = await app.listings.getOwnListing(token);
    await app.listings.save(token, listing.providerId, {
      title: "Cabure",
      rubro: "stay",
      propertyType: "cabin",
      placeType: "entire",
      approximatePriceText: "61000",
      description: listing.description,
    });
    const rows = await app.search.searchDirectory({ rubro: "stay" });
    expect(rows[0]?.slug).toBe("cabure");
  });

  it("ranks the more recently connected provider when content freshness matches", async () => {
    const { app, repo } = await createTestApp();
    const state = await repo.load();
    const amaike = state.profiles.find((row) => row.email === PROVIDER_A.email)!;
    const cabure = state.profiles.find((row) => row.email === PROVIDER_B.email)!;
    amaike.lastConnectedAt = "2026-12-01T12:00:00.000Z";
    cabure.lastConnectedAt = "2026-12-20T12:00:00.000Z";
    await repo.save(state);
    const rows = await app.search.searchDirectory({ rubro: "stay" });
    expect(rows[0]?.slug).toBe("cabure");
  });

  it("ranks the provider with more counted contacts when activity freshness matches", async () => {
    const { app } = await createTestApp();
    await app.contacts.recordClick({
      slug: "cabure",
      channel: "whatsapp",
      visitorKey: "visitor-1",
    });
    const rows = await app.search.searchDirectory({ rubro: "stay" });
    expect(rows[0]?.slug).toBe("cabure");
  });

  it("counts a repeated same-day WhatsApp click once and ignores directions", async () => {
    const { app, repo } = await createTestApp();
    await app.contacts.recordClick({ slug: "amaike", channel: "whatsapp", visitorKey: "visitor-1" });
    await app.contacts.recordClick({ slug: "amaike", channel: "whatsapp", visitorKey: "visitor-1" });
    await expect(
      app.contacts.recordClick({ slug: "amaike", channel: "directions", visitorKey: "visitor-1" }),
    ).rejects.toThrow();
    const state = await repo.load();
    const provider = state.providers.find((row) => row.slug === "amaike")!;
    expect(state.contactClicks.filter((row) => row.providerId === provider.id)).toHaveLength(1);
  });

  it("drops inquiries older than 90 days and counts a same-day email once", async () => {
    const { app, repo } = await createTestApp();
    const state = await repo.load();
    const cabure = state.providers.find((row) => row.slug === "cabure")!;
    const listing = state.listings.find((row) => row.providerId === cabure.id)!;
    state.inquiries.push(
      {
        id: "inq_old",
        providerId: cabure.id,
        listingId: listing.id,
        name: "Vieja",
        email: "vieja@example.com",
        message: "Hola",
        checkIn: null,
        checkOut: null,
        partySize: null,
        couponClaimId: null,
        status: "pending",
        createdAt: "2026-01-01T00:00:00.000Z",
      },
      {
        id: "inq_a",
        providerId: cabure.id,
        listingId: listing.id,
        name: "Ana",
        email: "ana@example.com",
        message: "Hola",
        checkIn: null,
        checkOut: null,
        partySize: null,
        couponClaimId: null,
        status: "pending",
        createdAt: new Date().toISOString(),
      },
      {
        id: "inq_b",
        providerId: cabure.id,
        listingId: listing.id,
        name: "Ana",
        email: "ana@example.com",
        message: "Otra",
        checkIn: null,
        checkOut: null,
        partySize: null,
        couponClaimId: null,
        status: "pending",
        createdAt: new Date().toISOString(),
      },
    );
    await repo.save(state);
    const rows = await app.search.searchDirectory({ rubro: "stay" });
    expect(rows[0]?.slug).toBe("cabure");
    expect(app.ranking.countedContacts(await repo.load(), cabure.id, new Date())).toBe(1);
  });

  it("falls back to title when activity scores match", async () => {
    const { app } = await createTestApp();
    const rows = await app.search.searchDirectory({ rubro: "stay" });
    expect(rows.map((row) => row.title)).toEqual([...rows.map((row) => row.title)].sort((a, b) => a.localeCompare(b)));
  });

  it("keeps cabin filters and hides the activity score from the public index", async () => {
    const { app, repo, token } = await readyProvider(PROVIDER_A.email, PROVIDER_A.password);
    const listing = await app.listings.getOwnListing(token);
    await app.listings.save(token, listing.providerId, {
      title: "Amaike",
      rubro: "stay",
      propertyType: "cabin",
      placeType: "entire",
      approximatePriceText: "45000",
      description: listing.description,
    });
    const cabins = await app.search.searchDirectory({ rubro: "stay", propertyType: "cabin" });
    expect(cabins.every((row) => row.propertyType === "cabin")).toBe(true);
    const index = buildListingsIndex(await repo.load());
    expect(index.items.every((item) => typeof item.rankScore === "number")).toBe(true);
    expect(JSON.stringify(index)).not.toMatch(/lastConnectedAt|contentUpdatedAt|visitorKey|contactClicks/);
  });
});
