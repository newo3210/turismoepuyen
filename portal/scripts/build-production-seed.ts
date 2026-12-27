import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildSeedState } from "../src/seed/build-seed";

const repoRoot = resolve(import.meta.dirname, "../..");
const state = buildSeedState(repoRoot);
const amaike = state.providers.find((row) => row.slug === "amaike");
const amaikeListing = amaike ? state.listings.find((row) => row.providerId === amaike.id) : undefined;
if (amaike && amaikeListing) {
  amaikeListing.approximatePriceText = "Consultar tarifa";
  amaikeListing.amenityIds = ["wifi"];
  amaikeListing.offeringIds = ["breakfast"];
  state.coupons.push({
    id: "cpn_amaike_demo",
    providerId: amaike.id,
    listingId: amaikeListing.id,
    title: "Consulta con beneficio local",
    conditions: "Un uso por email. Sin pago online.",
    expiresAt: "2027-12-31",
    stock: 8,
  });
}

const out = process.argv[2];
if (!out) throw new Error("Output path required");
writeFileSync(out, JSON.stringify(state), "utf8");
console.log(`providers ${state.providers.length}`);
