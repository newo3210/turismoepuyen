import { describe, expect, it } from "vitest";
import {
  cardMetadata,
  homeSearchHref,
  selectHomeCards,
  selectHomeCoupons,
} from "../src/services/v2-catalog-service";

const today = "2026-12-27";

describe("v2 catalog", () => {
  it("routes home search to the matching directory and keeps the query", () => {
    expect(homeSearchHref({ rubro: "stay", query: "lago" })).toBe("/alojamientos/?q=lago");
    expect(homeSearchHref({ rubro: "food", query: "" })).toBe("/gastronomia/");
    expect(homeSearchHref({ rubro: "activity", query: "pesca" })).toBe("/actividades/?q=pesca");
    expect(homeSearchHref({ rubro: "guide", query: "trekking" })).toBe("/guias/?q=trekking");
    expect(homeSearchHref({ rubro: "service", query: "remis" })).toBe("/servicios/?q=remis");
    expect(homeSearchHref({ rubro: "stay", lat: -42.23, lng: -71.37 })).toBe("/alojamientos/?lat=-42.23&lng=-71.37");
  });

  it("keeps only active published coupons and caps the home grid", () => {
    const coupons = [
      { id: "a", listingId: "lst_a", title: "Activo", expiresAt: "2027-01-01", stock: 2 },
      { id: "b", listingId: "lst_b", title: "Vencido", expiresAt: "2026-01-01", stock: 4 },
      { id: "c", listingId: "lst_c", title: "Sin stock", expiresAt: "2027-01-01", stock: 0 },
      { id: "d", listingId: "lst_d", title: "Oculto", expiresAt: "2027-01-01", stock: 3 },
    ];
    const listings = [
      { id: "lst_a", providerId: "p1", publishStatus: "published" },
      { id: "lst_b", providerId: "p2", publishStatus: "published" },
      { id: "lst_c", providerId: "p3", publishStatus: "published" },
      { id: "lst_d", providerId: "p4", publishStatus: "unpublished" },
    ];
    const providers = [
      { id: "p1", slug: "amaike", publishStatus: "published", status: "active" },
      { id: "p2", slug: "paty", publishStatus: "published", status: "active" },
      { id: "p3", slug: "cabure", publishStatus: "published", status: "active" },
      { id: "p4", slug: "oculto", publishStatus: "unpublished", status: "active" },
    ];

    const selected = selectHomeCoupons(coupons, listings, providers, today, 6);
    expect(selected.map((row) => row.id)).toEqual(["a"]);
    expect(selected[0].listingHref).toBe("/prestadores/amaike/");
  });

  it("builds spaced card metadata and a listing href for published rows", () => {
    const cards = selectHomeCards(
      [
        {
          slug: "amaike",
          rubro: "stay",
          published: true,
          title: "Amaike",
          zone: "El Pedregoso",
          price: "ARS 46.500",
          maxGuests: 5,
          propertyType: "cabin",
          heroPhoto: "/photo.jpg",
          listingHref: "/prestadores/amaike/",
          rankScore: 10,
        },
        {
          slug: "draft",
          rubro: "stay",
          published: false,
          title: "Borrador",
          listingHref: "/prestadores/draft/",
          rankScore: 99,
        },
      ],
      "stay",
      6,
    );

    expect(cards).toHaveLength(1);
    expect(cardMetadata(cards[0])).toEqual({
      title: "Amaike",
      kicker: "Cabaña",
      zone: "El Pedregoso",
      detail: "5 huéspedes",
      price: "ARS 46.500",
      href: "/prestadores/amaike/",
      photo: "/photo.jpg",
    });
  });
});
