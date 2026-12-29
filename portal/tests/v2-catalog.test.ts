import { describe, expect, it } from "vitest";
import {
  cardMetadata,
  cardView,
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

  it("builds a stay card from capacity, amenities, and the published price", () => {
    const view = cardView({
      slug: "cabanas-del-epuyen",
      rubro: "stay",
      published: true,
      title: "Cabañas del Epuyen",
      zone: "Riconada",
      price: "ARS 86.000",
      maxGuests: 3,
      bedroomCount: 3,
      propertyType: "cabin",
      amenityIds: ["grill", "heating_wood", "wifi"],
      locationHighlights: ["waterfront"],
      heroPhoto: "/stay.jpg",
      listingHref: "/prestadores/cabanas-del-epuyen/",
      photos: ["/stay.jpg", "/stay-2.jpg"],
    });

    expect(view.variant).toBe("stay");
    expect(view.category).toBe("alojamiento");
    expect(view.id).toBe("cabanas-del-epuyen");
    expect(view.badge).toBe("Cabaña · Riconada");
    expect(view.facts).toEqual(["3 huéspedes", "3 dorm.", "Parrilla", "Vista al lago"]);
    expect(view.priceLabel).toBe("Desde ARS 86.000");
    expect(view.actionLabel).toBe("Consultar disponibilidad");
    expect(view.photos).toEqual(["/stay.jpg", "/stay-2.jpg"]);
    expect(view.rating).toBe("");
  });

  it("builds a food card from categories and WhatsApp without an open-now claim", () => {
    const view = cardView({
      slug: "3-halcones",
      rubro: "food",
      published: true,
      title: "3 Halcones",
      zone: "Casco Urbano (Barrio Alto)",
      price: "ARS 17.500",
      categories: ["Confitería", "Heladería"],
      whatsapp: "5492945595555",
      description: "Datos de prueba. 3 Halcones es un propuesta gastronómica de demostración.",
      heroPhoto: "/food.jpg",
      listingHref: "/prestadores/3-halcones/",
    });

    expect(view.variant).toBe("food");
    expect(view.category).toBe("gastronomia");
    expect(view.pills).toEqual(["Confitería", "Heladería"]);
    expect(view.statusLabel).toBe("Casco Urbano (Barrio Alto)");
    expect(view.actionLabel).toBe("Pedir por WhatsApp");
    expect(view.actionHref).toBe("https://wa.me/5492945595555");
    expect(view.note).toBe("");
    expect(view.statusLabel).not.toMatch(/abierto/i);
  });

  it("builds an activity poster without invented duration or difficulty", () => {
    const view = cardView({
      slug: "guia-trekking-epuyen",
      rubro: "guide",
      published: true,
      title: "Trekking Epuyen",
      zone: "Epuyén",
      price: "ARS 21.000",
      categories: ["Guía"],
      familyOk: true,
      heroPhoto: "/guide.jpg",
      listingHref: "/prestadores/guia-trekking-epuyen/",
    });

    expect(view.variant).toBe("activity");
    expect(view.category).toBe("actividades");
    expect(view.badge).toBe("Guía");
    expect(view.facts).toEqual(["Epuyén", "Familiar"]);
    expect(view.priceLabel).toBe("Desde ARS 21.000");
    expect(view.actionLabel).toBe("Ver Experiencia");
    expect(view.facts.join(" ")).not.toMatch(/dificultad|duración/i);
  });
});
