import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { buildSeedState } from "../src/seed/build-seed";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

describe("inventory seed", () => {
  it("imports 30 stays, 19 food, 8 services, and 4 guides", () => {
    const state = buildSeedState(repoRoot);
    const byRubro = (rubro: string) => state.providers.filter((row) => row.rubro === rubro);
    expect(byRubro("stay")).toHaveLength(30);
    expect(byRubro("food")).toHaveLength(19);
    expect(byRubro("service")).toHaveLength(8);
    expect(byRubro("guide")).toHaveLength(4);
    expect(state.listings).toHaveLength(61);
    expect(state.providers.every((row) => row.legacyId)).toBe(true);
  });

  it("reads first-party JSON and the guides HTML, not a third-party scrape", () => {
    const html = readFileSync(resolve(repoRoot, "mirror/guias/index.html"), "utf8");
    expect(html).toContain("Puerto Bonito Aventura");
    const state = buildSeedState(repoRoot);
    expect(state.listings.some((row) => row.title === "Amaike")).toBe(true);
    expect(state.listings.some((row) => row.title === "Puerto Bonito Aventura")).toBe(true);
  });
});
