import { z } from "zod";
import type { CatalogCardView } from "../services/v2-catalog-service";

// Geo point - WGS84 coordinates used for straight-line distance.
export const geoPointSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

// Activity - published thing to do, its reference points, and where they come from.
export const activitySchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  excerpt: z.string(),
  photo: z.string(),
  href: z.string().min(1),
  points: z.array(geoPointSchema).min(1),
  source: z.string().min(1),
  sameAsSlug: z.string().optional(),
});

export type GeoPoint = z.infer<typeof geoPointSchema>;
export type Activity = z.infer<typeof activitySchema>;

// Suggestion kinds - the three groups and the rule that picked each one.
export type SuggestionKind = "stay" | "food" | "activity";
export type SuggestionBasis = "nearby" | "similar" | "general";

// Suggestion item - card data plus distance and shared traits.
export type SuggestionItem = {
  card: CatalogCardView;
  distanceMeters: number | null;
  shared: string[];
};

// Suggestion group - one rubro block at the bottom of a microsite.
export type SuggestionGroup = {
  kind: SuggestionKind;
  basis: SuggestionBasis;
  radiusMeters: number | null;
  items: SuggestionItem[];
};
