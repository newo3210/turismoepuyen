import { z } from "zod";
import { PLACE_TYPES, PROPERTY_TYPES } from "../catalog/listing-taxonomy";

const propertyIds = PROPERTY_TYPES.map((row) => row.id) as [string, ...string[]];
const placeIds = PLACE_TYPES.map((row) => row.id) as [string, ...string[]];

// Bed row schema - type and quantity from the stay editor.
export const bedSchema = z.object({
  bedType: z.enum(["double", "single", "sofa"]),
  quantity: z.number().int().nonnegative(),
  sectorId: z.string().nullable().optional(),
});

// Sector schema - prompted photo space label and optional bed note.
export const sectorSchema = z.object({
  sectorType: z.string().min(1),
  label: z.string().min(1),
  bedNote: z.string().nullable().optional(),
});

// Banner schema - image path plus optional promo copy.
export const bannerSchema = z.object({
  path: z.string().min(1),
  promoText: z.string().optional(),
});

// Listing update - shared fields; stay listings require property and place type.
export const listingUpdateSchema = z
  .object({
    title: z.string().min(1),
    rubro: z.enum(["stay", "food", "service", "guide"]),
    description: z.string().optional(),
    hostName: z.string().optional(),
    hostAvatarUrl: z
      .string()
      .url()
      .refine((value) => value.startsWith("https://"), "Avatar URL must be https")
      .nullable()
      .optional(),
    approximatePriceText: z.string().optional(),
    currencyHint: z.string().optional(),
    contactEmail: z.string().optional(),
    contactPhone: z.string().optional(),
    whatsapp: z.string().optional(),
    lat: z.number().nullable().optional(),
    lng: z.number().nullable().optional(),
    zone: z.string().optional(),
    address: z.string().optional(),
    propertyType: z.enum(propertyIds).optional(),
    placeType: z.enum(placeIds).optional(),
    maxGuests: z.number().int().positive().optional(),
    bedroomCount: z.number().int().nonnegative().optional(),
    bathroomCount: z.number().int().nonnegative().optional(),
    pets: z.boolean().optional(),
    familyOk: z.boolean().optional(),
    freeCancellation: z.boolean().optional(),
    selfCheckin: z.boolean().optional(),
    hostLanguages: z.array(z.string()).optional(),
    locationHighlights: z.array(z.string()).optional(),
    amenityIds: z.array(z.string()).optional(),
    offeringIds: z.array(z.string()).optional(),
    amenityExtras: z.array(z.string()).optional(),
    offeringExtras: z.array(z.string()).optional(),
    beds: z.array(bedSchema).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.rubro === "stay") {
      if (!value.propertyType) {
        ctx.addIssue({ code: "custom", message: "Stay listings require a property type", path: ["propertyType"] });
      }
      if (!value.placeType) {
        ctx.addIssue({ code: "custom", message: "Stay listings require a place type", path: ["placeType"] });
      }
    }
  });

// Photo add input - kind and optional sector or hero rank.
export const photoAddSchema = z.object({
  kind: z.enum(["hero", "banner", "sector"]),
  path: z.string().min(1),
  heroRank: z.number().int().min(1).max(5).optional(),
  sectorId: z.string().optional(),
  promoText: z.string().optional(),
});

export type ListingUpdate = z.infer<typeof listingUpdateSchema>;
