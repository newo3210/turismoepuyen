import { describe, expect, it } from "vitest";
import { buildListingHtml, listingGalleryPhotos } from "../src/presentation/listing-view";

// Fixture listing - stay payload used by the public microsite template.
const stayListing = {
  title: "Amaike",
  description: "Cabaña frente al bosque con wifi y desayuno.",
  hostName: "Amaike",
  hostAvatarUrl: null,
  hostAvatarPath: null,
  approximatePriceText: "Consultar tarifa",
  contactEmail: "hola@amaike.test",
  contactPhone: "+542944714178",
  whatsapp: "5492944714178",
  lat: -42.14,
  lng: -71.4,
  zone: "El Pedregoso",
  address: "Quetros 38",
  propertyType: "cabin",
  placeType: "entire",
  maxGuests: 4,
  bedroomCount: 1,
  bathroomCount: 1,
  pets: true,
  familyOk: true,
  freeCancellation: false,
  selfCheckin: false,
  hostLanguages: ["lang_es"],
  locationHighlights: ["hl_lake"],
  amenityExtras: [],
  offeringExtras: [],
  rubro: "stay" as const,
  amenityGroups: [
    {
      group: "Esenciales / Conectividad",
      items: [{ id: "wifi", label: "Wifi", iconKey: "wifi" }],
    },
  ],
  offeringGroups: [
    {
      group: "Servicios extra / prestaciones",
      items: [{ id: "breakfast", label: "Desayuno", iconKey: "breakfast" }],
    },
  ],
  highlightGroups: [{ group: "Destacados", items: [{ id: "hl_lake", label: "Cerca del lago", iconKey: "water" }] }],
  photos: [
    { path: "/fotos/1.jpg", kind: "hero" as const, heroRank: 1, promoText: null },
    { path: "/fotos/2.jpg", kind: "hero" as const, heroRank: 2, promoText: null },
    { path: "/fotos/3.jpg", kind: "hero" as const, heroRank: 3, promoText: null },
    { path: "/fotos/4.jpg", kind: "hero" as const, heroRank: 4, promoText: null },
    { path: "/fotos/5.jpg", kind: "hero" as const, heroRank: 5, promoText: null },
    { path: "/promo.jpg", kind: "banner" as const, heroRank: null, promoText: "Promo invierno" },
  ],
  sectors: [
    {
      id: "sec_1",
      label: "Dormitorio",
      bedNote: "1 cama matrimonial",
      photos: [{ path: "/fotos/dorm.jpg" }],
    },
  ],
  beds: [{ bedType: "double", quantity: 1 }],
  coupons: [{ id: "cpn_1", title: "Consulta con beneficio local" }],
  unavailableDates: ["2026-12-26"],
};

describe("public listing view", () => {
  it("renders the marketplace listing regions for a stay", () => {
    const html = buildListingHtml(stayListing, { clippedCouponId: null, confirmation: "" });
    expect(html).toContain("listing-page");
    expect(html).toContain("Amaike");
    expect(html).toContain("listing-gallery");
    expect(html).toContain('data-count="5"');
    expect(html).toContain("Mostrar todas las fotos");
    expect(html).toContain("listing-rail");
    expect(html).toContain("Consultar tarifa");
    expect(html).toContain("Wifi");
    expect(html).toContain("Qué ofrece este lugar");
    expect(html).toContain("Dónde vas a dormir");
    expect(html).toContain("Dormitorio");
    expect(html).toContain("Dónde vas a estar");
    expect(html).toContain("Conocé al anfitrión");
    expect(html).toContain("checkIn");
    expect(html).toContain("openstreetmap.org");
    expect(html).not.toMatch(/airbnb/i);
    expect(html).not.toContain("Reservar");
  });

  it("hides stay calendar fields on a service listing", () => {
    const html = buildListingHtml(
      { ...stayListing, rubro: "service", title: "Chofer Pablo" },
      { clippedCouponId: null, confirmation: "" },
    );
    expect(html).toContain("Chofer Pablo");
    expect(html).not.toContain('name="checkIn"');
    expect(html).not.toContain("Dónde vas a dormir");
    expect(html).toContain("Enviar consulta");
  });

  it("orders hero photos by rank and ignores banners in the mosaic", () => {
    const photos = listingGalleryPhotos(stayListing.photos);
    expect(photos.map((photo) => photo.path)).toEqual([
      "/fotos/1.jpg",
      "/fotos/2.jpg",
      "/fotos/3.jpg",
      "/fotos/4.jpg",
      "/fotos/5.jpg",
    ]);
  });
});
