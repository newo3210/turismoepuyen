import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildSeedState, hashSeedPasswords } from "./build-seed";
import { fillDemoListings, listDemoPhotos } from "./fill-demo-listings";
import { buildListingsIndex } from "./listings-index";
import { credentialSidecar, publicSeedPayload } from "./public-seed";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "../../..");

// Write seed artifacts - public JSON without hashes, private credentials sidecar.
async function main() {
  const state = await hashSeedPasswords(buildSeedState(repoRoot));
  fillDemoListings(state, listDemoPhotos(repoRoot));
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
