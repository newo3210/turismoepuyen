import { describe, expect, it } from "vitest";
import { listingSlugFromPath, seedJsonCandidates, siteBase, withBase } from "../src/presentation/site-path";

// Pages base - project GitHub Pages serves the site under /turismoepuyen.
describe("site path helpers", () => {
  it("reads the listing slug with or without the Pages base path", () => {
    expect(listingSlugFromPath("/prestadores/amaike/")).toBe("amaike");
    expect(listingSlugFromPath("/turismoepuyen/prestadores/amaike/")).toBe("amaike");
    expect(listingSlugFromPath("/turismoepuyen/alojamientos/")).toBe("");
  });

  it("prefixes root-relative URLs only on the Pages base path", () => {
    expect(siteBase("/alojamientos/")).toBe("");
    expect(siteBase("/turismoepuyen/alojamientos/")).toBe("/turismoepuyen");
    expect(withBase("/prestadores/amaike/", "/alojamientos/")).toBe("/prestadores/amaike/");
    expect(withBase("/prestadores/amaike/", "/turismoepuyen/alojamientos/")).toBe(
      "/turismoepuyen/prestadores/amaike/",
    );
    expect(withBase("/turismoepuyen/prestadores/amaike/", "/turismoepuyen/alojamientos/")).toBe(
      "/turismoepuyen/prestadores/amaike/",
    );
    expect(withBase("https://turismoepuyen.com.ar/", "/turismoepuyen/")).toBe("https://turismoepuyen.com.ar/");
  });

  it("tries the local seed path and the static Pages seed path", () => {
    expect(seedJsonCandidates("/prestadores/amaike/")).toEqual([
      "/portal-data/seed.json",
      "/data/portal-seed.json",
    ]);
    expect(seedJsonCandidates("/turismoepuyen/prestadores/amaike/")).toEqual([
      "/turismoepuyen/portal-data/seed.json",
      "/turismoepuyen/data/portal-seed.json",
    ]);
  });
});
