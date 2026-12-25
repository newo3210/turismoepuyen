import { z } from "zod";

// Two-level stay filters - type first, then attributes from the taxonomy.
export const stayFilterLevels = {
  level1: ["propertyType", "placeType"],
  level2: [
    "maxGuests",
    "bedrooms",
    "beds",
    "bathrooms",
    "pets",
    "language",
    "highlights",
    "amenities",
    "dates",
    "price",
  ],
} as const;

// Directory search - query plus stay and non-stay filters.
export const directorySearchSchema = z.object({
  rubro: z.enum(["stay", "food", "service", "guide"]).optional(),
  query: z.string().optional(),
  category: z.string().optional(),
  zone: z.string().optional(),
  propertyType: z.string().optional(),
  placeType: z.string().optional(),
  minGuests: z.number().int().positive().optional(),
  bedroomCount: z.number().int().nonnegative().optional(),
  bathroomCount: z.number().int().nonnegative().optional(),
  minBeds: z.number().int().nonnegative().optional(),
  pets: z.boolean().optional(),
  familyOk: z.boolean().optional(),
  freeCancellation: z.boolean().optional(),
  selfCheckin: z.boolean().optional(),
  language: z.string().optional(),
  highlight: z.string().optional(),
  amenityIds: z.array(z.string()).optional(),
  checkIn: z.string().optional(),
  checkOut: z.string().optional(),
  maxPrice: z.number().optional(),
});

export type DirectorySearch = z.infer<typeof directorySearchSchema>;
