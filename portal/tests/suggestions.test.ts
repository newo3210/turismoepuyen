import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createPortalApp } from "../src/app";
import type { Activity } from "../src/contracts/suggestions";
import type { Listing, PortalState, Provider, Rubro } from "../src/contracts/types";
import { MemoryPortalRepository } from "../src/repositories/memory-repository";
import { emptyState } from "../src/repositories/portal-repository";
import { blankListing } from "../src/services/admin-service";
import { buildSuggestions, distanceMeters } from "../src/services/suggestion-service";
import { distanceLabel, suggestionsHtml } from "../src/presentation/suggestions-view";
import { ACTIVITIES } from "../src/catalog/activities";
import { activitySchema } from "../src/contracts/suggestions";

// Fixture origin - one degree of latitude is about 111,195 m.
const ORIGIN = { lat: -42.22, lng: -71.4 };
const north = (meters: number) => ({ lat: ORIGIN.lat + meters / 111195, lng: ORIGIN.lng });

// Fixture builder - one published provider and listing per call.
function add(state: PortalState, slug: string, rubro: Rubro, fields: Partial<Listing> = {}, provider: Partial<Provider> = {}) {
  const id = `prv_${slug}`;
  state.providers.push({
    id,
    slug,
    rubro,
    legacyId: slug,
    profileId: `usr_${slug}`,
    status: "active",
    publishStatus: "published",
    displayName: slug,
    adminUnpublished: false,
    ...provider,
  });
  state.listings.push({ ...blankListing(id, slug, rubro), ...ORIGIN, publishStatus: "published", ...fields });
}

function activity(id: string, meters: number, sameAsSlug?: string): Activity {
  return { id, title: id, excerpt: "Texto", photo: "/a.jpg", href: "/actividades/", points: [north(meters)], source: "test", sameAsSlug };
}

const ids = (group: { items: Array<{ card: { id: string } }> }) => group.items.map((item) => item.card.id);

describe("microsite suggestions", () => {
  it("measures straight-line distance", () => {
    expect(distanceMeters(ORIGIN, north(500))).toBeCloseTo(500, -1);
  });

  it("cross-links groups on stay and food microsites", () => {
    const state = emptyState();
    add(state, "s1", "stay");
    add(state, "s2", "stay", north(100));
    add(state, "f1", "food", north(100));
    add(state, "f2", "food", north(200));
    const acts = [activity("a1", 300)];
    const shape = (slug: string) => buildSuggestions(state, slug, acts).map((g) => `${g.kind}:${g.basis}`);
    expect(shape("s1")).toEqual(["food:nearby", "activity:nearby", "stay:similar"]);
    expect(shape("f1")).toEqual(["stay:nearby", "activity:nearby", "food:similar"]);
  });

  it("keeps the 600 m radius when three candidates fit", () => {
    const state = emptyState();
    add(state, "s1", "stay");
    [500, 100, 300, 400].forEach((m) => add(state, `f${m}`, "food", north(m)));
    const [food] = buildSuggestions(state, "s1", []);
    expect(food.radiusMeters).toBe(600);
    expect(ids(food)).toEqual(["f100", "f300", "f400"]);
  });

  it("widens the radius when fewer than three candidates fit", () => {
    const state = emptyState();
    add(state, "s1", "stay");
    [200, 1200, 2500, 9000].forEach((m) => add(state, `f${m}`, "food", north(m)));
    const [food] = buildSuggestions(state, "s1", []);
    expect(food.radiusMeters).toBe(3000);
    expect(ids(food)).toEqual(["f200", "f1200", "f2500"]);
  });

  it("ranks similar food by category before distance", () => {
    const state = emptyState();
    add(state, "f1", "food", { categories: ["Rotisería"] });
    add(state, "near", "food", { ...north(50), categories: ["Fábrica"] });
    add(state, "same", "food", { ...north(4000), categories: ["Rotisería"] });
    add(state, "related", "food", { ...north(2000), categories: ["Pizzería"] });
    const [food] = buildSuggestions(state, "f1", []);
    expect(ids(food)).toEqual(["same", "related", "near"]);
    expect(food.items[0].shared).toContain("Rotisería");
  });

  it("ranks similar stays by property type and capacity", () => {
    const state = emptyState();
    add(state, "s1", "stay", { propertyType: "cabin", maxGuests: 6 });
    add(state, "hostel", "stay", { ...north(50), propertyType: "hostel", maxGuests: 2 });
    add(state, "cabin", "stay", { ...north(5000), propertyType: "cabin", maxGuests: 6 });
    const [stay] = buildSuggestions(state, "s1", []);
    expect(ids(stay)).toEqual(["cabin", "hostel"]);
    expect(stay.items[0].shared).toContain("Cabaña");
  });

  it("excludes unpublished, disabled, and same-place entries", () => {
    const state = emptyState();
    add(state, "s1", "stay");
    add(state, "hidden", "food", { publishStatus: "unpublished" });
    add(state, "off", "food", {}, { status: "disabled" });
    add(state, "ok", "food", north(100));
    const groups = buildSuggestions(state, "s1", [activity("self", 0, "s1"), activity("a1", 100)]);
    expect(groups.flatMap(ids)).toEqual(["ok", "a1"]);
    expect(buildSuggestions(state, "hidden", [])).toEqual([]);
  });

  it("suggests without distances when the listing has no coordinates", () => {
    const state = emptyState();
    add(state, "g1", "guide", { lat: null, lng: null });
    add(state, "s1", "stay");
    add(state, "f1", "food");
    const groups = buildSuggestions(state, "g1", [activity("a1", 100)]);
    expect(groups.map((g) => g.kind)).toEqual(["stay", "food", "activity"]);
    for (const group of groups) {
      expect(group.basis).toBe("general");
      expect(group.radiusMeters).toBeNull();
      expect(group.items[0].distanceMeters).toBeNull();
    }
  });

  it("fills three groups for every seeded stay and food listing", async () => {
    const seed = JSON.parse(readFileSync("public/data/seed.json", "utf8")) as PortalState;
    const app = createPortalApp(new MemoryPortalRepository(seed));
    for (const provider of seed.providers.filter((p) => p.rubro === "stay" || p.rubro === "food")) {
      const groups = await app.suggestions.forListing(provider.slug);
      expect(groups.map((g) => g.items.length)).toEqual([3, 3, 3]);
      expect(groups.flatMap(ids)).not.toContain(provider.slug);
    }
  });

  it("keeps the activity catalog valid", () => {
    for (const row of ACTIVITIES) expect(activitySchema.safeParse(row).success).toBe(true);
  });

  it("renders escaped fallback cards under the Pages base path", () => {
    const state = emptyState();
    add(state, "s1", "stay");
    [100, 200, 300].forEach((m) => add(state, `f${m}`, "food", { ...north(m), title: "<b>x</b>" }));
    add(state, "s2", "stay");
    const html = suggestionsHtml(buildSuggestions(state, "s1", [activity("a1", 2400)]), "/turismoepuyen/prestadores/s1/");
    expect(html).toContain("A menos de 600 m de este lugar.");
    expect(html).toContain("Lo más cercano a este lugar, hasta 2,4 km.");
    expect(html).toContain('href="/turismoepuyen/prestadores/f100/"');
    expect(html).toContain("&lt;b&gt;x&lt;/b&gt;");
    expect(suggestionsHtml([], "/")).toBe("");
  });

  it("formats distances for visitors", () => {
    expect(distanceLabel(20)).toBe("A menos de 50 m");
    expect(distanceLabel(312)).toBe("A 300 m");
    expect(distanceLabel(1440)).toBe("A 1,4 km");
    expect(distanceLabel(3000)).toBe("A 3 km");
  });
});
