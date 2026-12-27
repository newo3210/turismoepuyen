import { z } from "zod";

// Contact click input - public pages send slug, channel, and a local visitor key.
export const contactClickSchema = z.object({
  slug: z.string().min(1),
  channel: z.enum(["whatsapp", "phone", "email"]),
  visitorKey: z.string().min(1),
});

export type ContactClickInput = z.infer<typeof contactClickSchema>;

// Ranking inputs - pure scorer fields used by tests and the public formula.
export const rankingInputSchema = z.object({
  contentUpdatedAt: z.string().nullable(),
  lastConnectedAt: z.string().nullable(),
  countedContacts: z.number().int().min(0),
  maxContacts: z.number().int().min(0),
  completeness: z.number().min(0).max(1),
  now: z.string().min(1),
});

export type RankingInput = z.infer<typeof rankingInputSchema>;
