import { describe, expect, it } from "vitest";
import { matchGuideItem, resolveDirectoryContact } from "../src/presentation/directory-rank-match";
import { scoreFromRankingInput } from "../src/services/ranking-service";

const items = [
  {
    legacyId: "verdasco-antonela",
    slug: "verdasco-antonela",
    rubro: "service",
    title: "Verdasco Antonela",
    rankScore: 55,
  },
  {
    legacyId: "guia-verdasco-antonela",
    slug: "guia-verdasco-antonela",
    rubro: "guide",
    title: "Verdasco Antonela",
    rankScore: 5,
  },
  {
    legacyId: "eputur-viajes-y-turismo",
    slug: "eputur-viajes-y-turismo",
    rubro: "service",
    title: "Eputur Viajes y Turismo",
    rankScore: 8,
  },
];

describe("guide card identity", () => {
  it("matches a guide card to the guide row when a service shares the title", () => {
    const match = matchGuideItem(items, { title: "Verdasco Antonela" });
    expect(match?.slug).toBe("guia-verdasco-antonela");
    expect(match?.rubro).toBe("guide");
  });
});

describe("directory contact target", () => {
  it("resolves a WhatsApp click from the detail sheet, not only from the card", () => {
    const match = resolveDirectoryContact(items, {
      kind: "service",
      sheetLegacyId: "eputur-viajes-y-turismo",
      sheetTitle: "Eputur Viajes y Turismo",
    });
    expect(match?.slug).toBe("eputur-viajes-y-turismo");
  });

  it("falls back to the sheet title inside the current directory", () => {
    const match = resolveDirectoryContact(items, {
      kind: "service",
      sheetTitle: "Verdasco Antonela",
    });
    expect(match?.slug).toBe("verdasco-antonela");
  });
});

describe("ranking input schema", () => {
  it("scores a recent content update above an untouched listing", () => {
    const now = "2026-12-25T15:00:00.000Z";
    const fresh = scoreFromRankingInput({
      contentUpdatedAt: now,
      lastConnectedAt: null,
      countedContacts: 0,
      maxContacts: 0,
      completeness: 0.5,
      now,
    });
    const stale = scoreFromRankingInput({
      contentUpdatedAt: null,
      lastConnectedAt: null,
      countedContacts: 0,
      maxContacts: 0,
      completeness: 0.5,
      now,
    });
    expect(fresh).toBeGreaterThan(stale);
  });
});
