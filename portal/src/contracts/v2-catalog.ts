import { z } from "zod";

// Home search input - rubro tab plus free-text query from the large search bar.
export const homeSearchSchema = z.object({
  rubro: z.enum(["stay", "food", "activity", "guide", "service"]),
  query: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
});

// Public listing row - fields the home grid needs from listings-index.json.
export const catalogListingSchema = z.object({
  slug: z.string().min(1),
  rubro: z.enum(["stay", "food", "service", "guide"]),
  published: z.boolean(),
  title: z.string().min(1),
  zone: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  price: z.string().optional().nullable(),
  maxGuests: z.number().optional().nullable(),
  propertyType: z.string().optional().nullable(),
  heroPhoto: z.string().optional().nullable(),
  listingHref: z.string().optional().nullable(),
  rankScore: z.number().optional().nullable(),
});

export type HomeSearchInput = z.infer<typeof homeSearchSchema>;
export type CatalogListing = z.infer<typeof catalogListingSchema>;
