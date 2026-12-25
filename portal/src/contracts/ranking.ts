import { z } from "zod";

// Contact click input - public pages send slug, channel, and a local visitor key.
export const contactClickSchema = z.object({
  slug: z.string().min(1),
  channel: z.enum(["whatsapp", "phone", "email"]),
  visitorKey: z.string().min(1),
});

export type ContactClickInput = z.infer<typeof contactClickSchema>;
