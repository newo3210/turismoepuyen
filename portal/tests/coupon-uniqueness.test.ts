import { describe, expect, it } from "vitest";
import { PROVIDER_A, createTestApp } from "./helpers";

describe("coupon uniqueness on inquiry", () => {
  it("clips without changing stock, then uses once per email", async () => {
    const { app } = await createTestApp();
    const session = await app.auth.signIn(PROVIDER_A.email, PROVIDER_A.password);
    await app.auth.changePassword(session.token, PROVIDER_A.password, "NuevaClaveA1!");
    const listing = await app.listings.getOwnListing(session.token);
    const coupon = await app.coupons.upsert(session.token, listing.providerId, {
      title: "10% en estadía",
      conditions: "Una noche mínimo",
      expiresAt: "2027-12-31",
      stock: 2,
    });

    const clipped = app.coupons.clip(coupon.id);
    expect(clipped.clipped).toBe(true);
    expect((await app.coupons.get(coupon.id))?.stock).toBe(2);

    const first = await app.inquiries.submit({
      slug: "amaike",
      name: "Ana",
      email: "ana@example.com",
      message: "Quiero reservar",
      checkIn: "2027-01-10",
      checkOut: "2027-01-12",
      partySize: 2,
      clippedCouponId: coupon.id,
    });
    expect(first.couponCode).toBeTruthy();
    expect(first.qrPayload).toContain(first.couponCode!);
    expect((await app.coupons.get(coupon.id))?.stock).toBe(1);

    await expect(
      app.inquiries.submit({
        slug: "amaike",
        name: "Ana",
        email: "ana@example.com",
        message: "Otra vez",
        checkIn: "2027-02-10",
        checkOut: "2027-02-12",
        partySize: 2,
        clippedCouponId: coupon.id,
      }),
    ).rejects.toThrow(/email|unique|already/i);
    expect((await app.coupons.get(coupon.id))?.stock).toBe(1);
  });

  it("stores an inquiry without a coupon and leaves stock unchanged", async () => {
    const { app } = await createTestApp();
    const session = await app.auth.signIn(PROVIDER_A.email, PROVIDER_A.password);
    await app.auth.changePassword(session.token, PROVIDER_A.password, "NuevaClaveA1!");
    const listing = await app.listings.getOwnListing(session.token);
    const coupon = await app.coupons.upsert(session.token, listing.providerId, {
      title: "Promo",
      conditions: "Demo",
      expiresAt: "2027-12-31",
      stock: 3,
    });
    await app.inquiries.submit({
      slug: "amaike",
      name: "Luis",
      email: "luis@example.com",
      message: "Consulta",
      checkIn: "2027-03-01",
      checkOut: "2027-03-03",
      partySize: 2,
    });
    expect((await app.coupons.get(coupon.id))?.stock).toBe(3);
  });
});
