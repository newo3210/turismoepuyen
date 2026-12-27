import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildSeedState, hashSeedPasswords } from "./build-seed";
import { buildListingsIndex } from "./listings-index";
import { credentialSidecar, publicSeedPayload } from "./public-seed";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "../../..");

// Write seed artifacts - public JSON without hashes, private credentials sidecar.
async function main() {
  const state = await hashSeedPasswords(buildSeedState(repoRoot));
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
  const seedPath = resolve(repoRoot, "portal/public/data/seed.json");
  const publicSeedPath = resolve(repoRoot, "mirror/data/portal-seed.json");
  const credentialsPath = resolve(repoRoot, "portal/private/credentials.json");
  const indexPath = resolve(repoRoot, "mirror/data/listings-index.json");
  const publicSeed = JSON.stringify(publicSeedPayload(state), null, 2);
  await mkdir(dirname(seedPath), { recursive: true });
  await mkdir(dirname(credentialsPath), { recursive: true });
  await writeFile(seedPath, publicSeed, "utf8");
  await writeFile(publicSeedPath, publicSeed, "utf8");
  await writeFile(credentialsPath, JSON.stringify(credentialSidecar(state), null, 2), "utf8");
  await writeFile(indexPath, JSON.stringify(buildListingsIndex(state), null, 2), "utf8");
  console.log(`Seeded ${state.providers.length} providers`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
