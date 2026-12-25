import { z } from "zod";

// Inquiry payload - email required; stay dates optional for other rubros.
export const inquirySchema = z
  .object({
    slug: z.string().min(1),
    name: z.string().min(1),
    email: z.string().regex(/^[^\s@]+@[^\s@]+$/),
    message: z.string().min(1),
    checkIn: z.string().optional(),
    checkOut: z.string().optional(),
    partySize: z.number().int().positive().optional(),
    clippedCouponId: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.checkIn && value.checkOut && value.checkIn >= value.checkOut) {
      ctx.addIssue({
        code: "custom",
        message: "Stay check-out must be after check-in",
        path: ["checkOut"],
      });
    }
  });

// Stay decision - provider confirm or decline.
export const stayDecisionSchema = z.object({
  inquiryId: z.string().min(1),
  decision: z.enum(["confirmed", "declined"]),
});
