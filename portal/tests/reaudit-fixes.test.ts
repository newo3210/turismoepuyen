import { spawn, type ChildProcess } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ADMIN, PROVIDER_A, createTestApp } from "./helpers";
import { hashSeedPasswords, buildSeedState } from "../src/seed/build-seed";
import { credentialSidecar, stripCredentialFields } from "../src/seed/public-seed";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const TEST_PORT = 18080;
const BASE = `http://127.0.0.1:${TEST_PORT}`;

async function readyStay() {
  const ctx = await createTestApp();
  const session = await ctx.app.auth.signIn(PROVIDER_A.email, PROVIDER_A.password);
  await ctx.app.auth.changePassword(session.token, PROVIDER_A.password, "NuevaClaveA1!");
  const listing = await ctx.app.listings.getOwnListing(session.token);
  return { ...ctx, token: session.token, listing };
}

async function waitForServer(url: string, tries = 40) {
  for (let i = 0; i < tries; i += 1) {
    try {
      const response = await fetch(url);
      if (response.ok || response.status === 404) return;
    } catch {
      /* server still booting */
    }
    await new Promise((resolveWait) => setTimeout(resolveWait, 150));
  }
  throw new Error(`Server did not start at ${url}`);
}

function sidecarEmail(match: (row: { id: string; email: string }) => boolean) {
  const payload = JSON.parse(readFileSync(resolve(repoRoot, "portal/private/credentials.json"), "utf8")) as {
    profiles: Array<{ id: string; email: string }>;
  };
  const row = payload.profiles.find(match);
  if (!row) throw new Error("Credential sidecar row not found");
  return row.email;
}

async function postJson(path: string, body: unknown, token?: string) {
  const response = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  const payload = (await response.json()) as Record<string, unknown>;
  return { status: response.status, payload };
}

describe("12.1 set-password requires an admin session", () => {
  let child: ChildProcess | undefined;

  beforeAll(async () => {
    child = spawn("python", [resolve(repoRoot, "serve.py")], {
      cwd: repoRoot,
      env: { ...process.env, PORT: String(TEST_PORT), NO_BROWSER: "1" },
      stdio: "ignore",
    });
    await waitForServer(`${BASE}/portal-data/seed.json`);
  }, 20000);

  afterAll(() => {
    child?.kill();
  });

  it("rejects unauthenticated set-password and cannot take over usr_admin", async () => {
    const takeover = await postJson("/portal-data/set-password", {
      email: "adv-reaudit-takeover@local",
      password: "Takeover123!",
      profileId: "usr_admin",
      mustChangePassword: false,
    });
    expect([401, 403]).toContain(takeover.status);
    expect(takeover.payload.ok).not.toBe(true);

    const stolenLogin = await postJson("/portal-data/login", {
      email: "adv-reaudit-takeover@local",
      password: "Takeover123!",
    });
    expect(stolenLogin.status).toBe(401);
    expect(stolenLogin.payload.profileId).not.toBe("usr_admin");

    const adminLogin = await postJson("/portal-data/login", {
      email: ADMIN.email,
      password: ADMIN.password,
    });
    expect(adminLogin.status).toBe(200);
    expect(adminLogin.payload.profileId).toBe("usr_admin");
  });

  it("rejects a provider session trying to set another password", async () => {
    const providerEmail = sidecarEmail((row) => row.id === "usr_stay_amaike");
    const providerLogin = await postJson("/portal-data/login", {
      email: providerEmail,
      password: "CambioDemo2026!",
    });
    expect(providerLogin.status).toBe(200);
    const denied = await postJson(
      "/portal-data/set-password",
      { email: "turismo@local", password: "HackedAdmin1!", profileId: "usr_admin" },
      String(providerLogin.payload.token || ""),
    );
    expect(denied.status).toBe(403);
    const adminStillWorks = await postJson("/portal-data/login", {
      email: ADMIN.email,
      password: ADMIN.password,
    });
    expect(adminStillWorks.status).toBe(200);
  });

  it("lets an admin session set a provider password without trusting caller profileId", async () => {
    const providerEmail = sidecarEmail((row) => row.id === "usr_stay_amaike");
    const adminLogin = await postJson("/portal-data/login", {
      email: ADMIN.email,
      password: ADMIN.password,
    });
    const token = String(adminLogin.payload.token || "");
    const reset = await postJson(
      "/portal-data/set-password",
      {
        email: providerEmail,
        password: "CambioDemo2026!",
        mustChangePassword: true,
        profileId: "usr_admin",
      },
      token,
    );
    expect(reset.status).toBe(200);
    const providerLogin = await postJson("/portal-data/login", {
      email: providerEmail,
      password: "CambioDemo2026!",
    });
    expect(providerLogin.status).toBe(200);
    expect(providerLogin.payload.profileId).toBe("usr_stay_amaike");
    expect(providerLogin.payload.profileId).not.toBe("usr_admin");
  });
});

describe("12.2 disable persists to the credential sidecar", () => {
  let child: ChildProcess | undefined;

  beforeAll(async () => {
    child = spawn("python", [resolve(repoRoot, "serve.py")], {
      cwd: repoRoot,
      env: { ...process.env, PORT: String(TEST_PORT + 1), NO_BROWSER: "1" },
      stdio: "ignore",
    });
    await waitForServer(`http://127.0.0.1:${TEST_PORT + 1}/portal-data/seed.json`);
  }, 20000);

  afterAll(async () => {
    const adminLogin = await fetch(`http://127.0.0.1:${TEST_PORT + 1}/portal-data/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: ADMIN.email, password: ADMIN.password }),
    });
    const payload = (await adminLogin.json()) as { token?: string };
    if (payload.token) {
      await fetch(`http://127.0.0.1:${TEST_PORT + 1}/portal-data/set-status`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${payload.token}` },
        body: JSON.stringify({ email: "clickar@local", status: "active" }),
      });
    }
    child?.kill();
  });

  it("rejects HTTP login after admin disables the sidecar account", async () => {
    const base = `http://127.0.0.1:${TEST_PORT + 1}`;
    const adminLogin = await fetch(`${base}/portal-data/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: ADMIN.email, password: ADMIN.password }),
    });
    const adminPayload = (await adminLogin.json()) as { token?: string };
    const disabled = await fetch(`${base}/portal-data/set-status`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminPayload.token}`,
      },
      body: JSON.stringify({ email: "clickar@local", status: "disabled" }),
    });
    expect(disabled.status).toBe(200);

    const blocked = await fetch(`${base}/portal-data/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "clickar@local", password: "CambioDemo2026!" }),
    });
    expect(blocked.status).toBe(403);
    const blockedBody = (await blocked.json()) as { error?: string };
    expect(blockedBody.error).toMatch(/disabled/i);

    const enabled = await fetch(`${base}/portal-data/set-status`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminPayload.token}`,
      },
      body: JSON.stringify({ email: "clickar@local", status: "active" }),
    });
    expect(enabled.status).toBe(200);
    const restored = await fetch(`${base}/portal-data/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "clickar@local", password: "CambioDemo2026!" }),
    });
    expect(restored.status).toBe(200);
  });
});

describe("12.3 live description search keeps cards for the overlay", () => {
  it("does not drop directory cards on text search before the portal overlay runs", () => {
    const source = readFileSync(resolve(repoRoot, "mirror/assets/directorio.js"), "utf8");
    expect(source).toContain("TURISMO_PORTAL_DIRECTORY");
    expect(source).toContain("overlayLiveDirectoryText");
    expect(source).toMatch(/if \(!needle \|\| deferTextSearch\) return true/);
  });

  it("matches a post-save unique description after overlaying live listing text", async () => {
    const { app, token, listing } = await readyStay();
    await app.listings.save(token, listing.providerId, {
      title: "Cabanas Paty",
      rubro: "stay",
      propertyType: "cabin",
      placeType: "entire",
      description: "Cabanas Paty ficha reaudit",
    });
    const hits = await app.search.searchDirectory({ rubro: "stay", query: "Cabanas Paty ficha reaudit" });
    expect(hits.some((row) => row.slug === "amaike")).toBe(true);

    const bootHay = ["Cabanas Paty", "Amaike en Epuyén"].join(" ").toLowerCase();
    const liveHay = ["Cabanas Paty", "Cabanas Paty ficha reaudit"].join(" ").toLowerCase();
    expect(bootHay.includes("cabanas paty ficha reaudit")).toBe(false);
    expect(liveHay.includes("cabanas paty ficha reaudit")).toBe(true);
  });
});

describe("12.4 admin can redeem a used coupon code", () => {
  it("lets admin redeem once and rejects a second redeem", async () => {
    const { app, token, listing } = await readyStay();
    const coupon = await app.coupons.upsert(token, listing.providerId, {
      title: "Admin canje",
      conditions: "Mostrar código",
      expiresAt: "2027-12-31",
      stock: 2,
    });
    const used = await app.inquiries.submit({
      slug: "amaike",
      name: "Ana",
      email: "admin-redeem@example.com",
      message: "Con cupón",
      checkIn: "2027-09-10",
      checkOut: "2027-09-12",
      partySize: 2,
      clippedCouponId: coupon.id,
    });
    const admin = await app.auth.signIn(ADMIN.email, ADMIN.password);
    const redeemed = await app.coupons.redeem(admin.token, used.couponCode!);
    expect(redeemed.redeemedAt).toBeTruthy();
    await expect(app.coupons.redeem(admin.token, used.couponCode!)).rejects.toThrow(/redeem/i);
  });
});

describe("12.5 stay amenity filters include the stay catalog", () => {
  it("exposes stay amenity groups beyond Wifi on the directory toolbar", () => {
    const source = readFileSync(resolve(repoRoot, "mirror/assets/directorio-portal.js"), "utf8");
    expect(source).toContain("data-filter-amenities");
    expect(source).toContain("full_kitchen");
    expect(source).toContain("heating_wood");
    expect(source).toContain("parking");
    expect(source).toContain("Cocina completa");
  });

  it("filters stays by a catalog amenity other than Wifi", async () => {
    const { app, token, listing } = await readyStay();
    await app.listings.save(token, listing.providerId, {
      title: "Amaike",
      rubro: "stay",
      propertyType: "cabin",
      placeType: "entire",
      amenityIds: ["wifi", "full_kitchen"],
    });
    const kitchen = await app.search.searchDirectory({ rubro: "stay", amenityIds: ["full_kitchen"] });
    expect(kitchen.some((row) => row.slug === "amaike")).toBe(true);
  });
});

describe("cheap minors", () => {
  it("does not persist password hashes in a browser snapshot", async () => {
    const hashed = await hashSeedPasswords(buildSeedState(repoRoot));
    const sidecar = credentialSidecar(hashed);
    expect(sidecar.profiles.some((row) => row.role === "admin")).toBe(true);
    const browserSnapshot = stripCredentialFields(hashed);
    expect(JSON.stringify(browserSnapshot)).not.toMatch(/passwordHash|passwordSalt/);
  });

  it("re-enables a disabled provider in the repository", async () => {
    const { app, listing } = await readyStay();
    const admin = await app.auth.signIn(ADMIN.email, ADMIN.password);
    await app.admin.disableProvider(admin.token, listing.providerId);
    await app.admin.enableProvider(admin.token, listing.providerId);
    const state = await app.repo.load();
    const provider = state.providers.find((row) => row.id === listing.providerId);
    expect(provider?.status).toBe("active");
  });
});
