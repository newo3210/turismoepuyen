import { describe, expect, it } from "vitest";
import { ADMIN, PROVIDER_A, PROVIDER_B, createTestApp } from "./helpers";

describe("ownership and roles", () => {
  it("rejects a provider writing another provider listing", async () => {
    const { app } = await createTestApp();
    const sessionA = await app.auth.signIn(PROVIDER_A.email, PROVIDER_A.password);
    await app.auth.changePassword(sessionA.token, PROVIDER_A.password, "NuevaClaveA1!");
    const sessionB = await app.auth.signIn(PROVIDER_B.email, PROVIDER_B.password);
    await app.auth.changePassword(sessionB.token, PROVIDER_B.password, "NuevaClaveB1!");
    const listingB = await app.listings.getOwnListing(sessionB.token);
    await expect(
      app.listings.save(sessionA.token, listingB.providerId, {
        title: "Hack",
        rubro: "stay",
        propertyType: "cabin",
        placeType: "entire",
        description: "no",
      }),
    ).rejects.toThrow(/ownership|forbidden|not allowed/i);
  });

  it("blocks a provider from admin console actions", async () => {
    const { app } = await createTestApp();
    const sessionA = await app.auth.signIn(PROVIDER_A.email, PROVIDER_A.password);
    await app.auth.changePassword(sessionA.token, PROVIDER_A.password, "NuevaClaveA1!");
    await expect(app.admin.listProviders(sessionA.token)).rejects.toThrow(/admin|forbidden/i);
  });

  it("lets admin list providers and create accounts without self-signup", async () => {
    const { app } = await createTestApp();
    expect(app.auth.hasPublicSignup()).toBe(false);
    const admin = await app.auth.signIn(ADMIN.email, ADMIN.password);
    const created = await app.admin.createProvider(admin.token, {
      email: "nuevo@local",
      displayName: "Nuevo Prestador",
      rubro: "food",
      temporaryPassword: "TempClave1!",
    });
    expect(created.mustChangePassword).toBe(true);
    const rows = await app.admin.listProviders(admin.token);
    expect(rows.some((row) => row.email === "nuevo@local")).toBe(true);
  });

  it("forces password change on first login and rejects disabled accounts", async () => {
    const { app } = await createTestApp();
    const first = await app.auth.signIn(PROVIDER_A.email, PROVIDER_A.password);
    expect(first.mustChangePassword).toBe(true);
    await expect(app.listings.getOwnListing(first.token)).rejects.toThrow(/password/i);

    const admin = await app.auth.signIn(ADMIN.email, ADMIN.password);
    await app.admin.disableProvider(admin.token, first.providerId!);
    await expect(app.auth.signIn(PROVIDER_A.email, PROVIDER_A.password)).rejects.toThrow(
      /disabled|locked/i,
    );
    const hidden = await app.listings.getPublicBySlug("amaike");
    expect(hidden).toBeNull();
  });
});
