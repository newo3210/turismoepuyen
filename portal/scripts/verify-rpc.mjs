import { createPortalApp } from "../src/app.ts";
import { MemoryPortalRepository } from "../src/repositories/memory-repository.ts";
import { buildSeedState, hashSeedPasswords } from "../src/seed/build-seed.ts";
import { resolve } from "node:path";

const repoRoot = resolve("..");
const repo = new MemoryPortalRepository(await hashSeedPasswords(buildSeedState(repoRoot)));
const app = createPortalApp(repo);

const providerEmail = "amaike.epuyen@hotmail.com";
const session = await app.auth.signIn(providerEmail, "CambioDemo2026!");
await app.auth.changePassword(session.token, "CambioDemo2026!", "NuevaClaveA1!");
const listing = await app.listings.getOwnListing(session.token);

const coupon = await app.coupons.upsert(session.token, listing.providerId, {
  title: "Demo",
  conditions: "Una vez",
  expiresAt: "2027-12-31",
  stock: 2,
});

await app.inquiries.submit({
  slug: "amaike",
  name: "Ana",
  email: "ana@example.com",
  message: "Hola",
  checkIn: "2027-08-01",
  checkOut: "2027-08-03",
  partySize: 2,
  clippedCouponId: coupon.id,
});

let reuseBlocked = false;
try {
  await app.inquiries.submit({
    slug: "amaike",
    name: "Ana",
    email: "ana@example.com",
    message: "Otra",
    checkIn: "2027-08-10",
    checkOut: "2027-08-12",
    partySize: 2,
    clippedCouponId: coupon.id,
  });
} catch (error) {
  reuseBlocked = /already|unique|email/i.test(String(error.message));
}

await app.stays.setUnavailable(session.token, listing.providerId, ["2027-09-01"]);
let overlapBlocked = false;
try {
  await app.inquiries.submit({
    slug: "amaike",
    name: "Luis",
    email: "luis@example.com",
    message: "Fechas",
    checkIn: "2027-09-01",
    checkOut: "2027-09-03",
    partySize: 2,
  });
} catch (error) {
  overlapBlocked = /overlap|unavailable/i.test(String(error.message));
}

const other = await app.auth.signIn("cabureepuyen@gmail.com", "CambioDemo2026!");
await app.auth.changePassword(other.token, "CambioDemo2026!", "NuevaClaveB1!");
let crossBlocked = false;
try {
  await app.listings.save(other.token, listing.providerId, {
    title: "Hack",
    rubro: "stay",
    propertyType: "cabin",
    placeType: "entire",
  });
} catch (error) {
  crossBlocked = /ownership|forbidden/i.test(String(error.message));
}

const result = { reuseBlocked, overlapBlocked, crossBlocked };
console.log(JSON.stringify(result, null, 2));
if (!reuseBlocked || !overlapBlocked || !crossBlocked) process.exit(1);
