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
    const extraHeroes = [
      "/wp-content/uploads/2024/12/frente.jpg",
      "/wp-content/uploads/2024/12/living-1.jpg",
      "/wp-content/uploads/2024/12/interior-1.jpg",
      "/wp-content/uploads/2024/12/habitacion-con-bano-3.jpg",
    ];
    extraHeroes.forEach((path, index) => {
      state.photos.push({
        id: `pho_${amaikeListing.id}_hero_${index + 2}`,
        listingId: amaikeListing.id,
        path,
        sort: index + 2,
        kind: "hero",
        heroRank: index + 2,
        sectorId: null,
        promoText: null,
      });
    });
    const demoSectors = [
      {
        id: `sec_${amaikeListing.id}_living`,
        sectorType: "living",
        label: "Living",
        bedNote: "Sofá y estar",
        photo: "/wp-content/uploads/2024/12/living-1.jpg",
      },
      {
        id: `sec_${amaikeListing.id}_bedroom`,
        sectorType: "bedroom",
        label: "Dormitorio",
        bedNote: "1 cama matrimonial",
        photo: "/wp-content/uploads/2024/12/habitacion-con-bano-3.jpg",
      },
    ];
    demoSectors.forEach((sector, index) => {
      state.sectors.push({
        id: sector.id,
        listingId: amaikeListing.id,
        sectorType: sector.sectorType,
        label: sector.label,
        bedNote: sector.bedNote,
        sort: index + 1,
      });
      state.photos.push({
        id: `pho_${sector.id}`,
        listingId: amaikeListing.id,
        path: sector.photo,
        sort: index + 1,
        kind: "sector",
        heroRank: null,
        sectorId: sector.id,
        promoText: null,
      });
    });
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
  const credentialsPath = resolve(repoRoot, "portal/private/credentials.json");
  const indexPath = resolve(repoRoot, "mirror/data/listings-index.json");
  await mkdir(dirname(seedPath), { recursive: true });
  await mkdir(dirname(credentialsPath), { recursive: true });
  await writeFile(seedPath, JSON.stringify(publicSeedPayload(state), null, 2), "utf8");
  await writeFile(credentialsPath, JSON.stringify(credentialSidecar(state), null, 2), "utf8");
  await writeFile(indexPath, JSON.stringify(buildListingsIndex(state), null, 2), "utf8");
  console.log(`Seeded ${state.providers.length} providers`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
