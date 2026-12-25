import { describe, expect, it } from "vitest";
import { PROVIDER_A, createTestApp } from "./helpers";

describe("stay date overlap", () => {
  it("rejects an inquiry that overlaps unavailable nights", async () => {
    const { app } = await createTestApp();
    const session = await app.auth.signIn(PROVIDER_A.email, PROVIDER_A.password);
    await app.auth.changePassword(session.token, PROVIDER_A.password, "NuevaClaveA1!");
    const listing = await app.listings.getOwnListing(session.token);
    await app.stays.setUnavailable(session.token, listing.providerId, ["2027-04-10", "2027-04-11"]);

    await expect(
      app.inquiries.submit({
        slug: "amaike",
        name: "Mora",
        email: "mora@example.com",
        message: "Fechas ocupadas",
        checkIn: "2027-04-10",
        checkOut: "2027-04-12",
        partySize: 2,
      }),
    ).rejects.toThrow(/overlap|unavailable/i);
  });

  it("confirming an inquiry blocks those nights; declining keeps them free", async () => {
    const { app } = await createTestApp();
    const session = await app.auth.signIn(PROVIDER_A.email, PROVIDER_A.password);
    await app.auth.changePassword(session.token, PROVIDER_A.password, "NuevaClaveA1!");
    const listing = await app.listings.getOwnListing(session.token);

    const pending = await app.inquiries.submit({
      slug: "amaike",
      name: "Paz",
      email: "paz@example.com",
      message: "Disponibles",
      checkIn: "2027-05-01",
      checkOut: "2027-05-03",
      partySize: 2,
    });
    await app.stays.decide(session.token, listing.providerId, pending.id, "confirmed");

    await expect(
      app.inquiries.submit({
        slug: "amaike",
        name: "Otra",
        email: "otra@example.com",
        message: "Choque",
        checkIn: "2027-05-02",
        checkOut: "2027-05-04",
        partySize: 2,
      }),
    ).rejects.toThrow(/overlap|unavailable/i);

    const second = await app.inquiries.submit({
      slug: "amaike",
      name: "Nico",
      email: "nico@example.com",
      message: "Otras fechas",
      checkIn: "2027-06-01",
      checkOut: "2027-06-03",
      partySize: 2,
    });
    await app.stays.decide(session.token, listing.providerId, second.id, "declined");
    const again = await app.inquiries.submit({
      slug: "amaike",
      name: "Sol",
      email: "sol@example.com",
      message: "Siguen libres",
      checkIn: "2027-06-01",
      checkOut: "2027-06-03",
      partySize: 2,
    });
    expect(again.status).toBe("pending");
  });
});
