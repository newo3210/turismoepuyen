import { z } from "zod";

// Coupon editor - title, conditions, expiry, and stock.
export const couponUpsertSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1),
  conditions: z.string().min(1),
  expiresAt: z.string().min(1),
  stock: z.number().int().nonnegative(),
});

// Clip is client-only and does not consume stock.
export const couponClipSchema = z.object({
  couponId: z.string().min(1),
});

// Coupon use on inquiry - email uniqueness is enforced in the service/RPC.
export const couponUseSchema = z.object({
  couponId: z.string().min(1),
  email: z.string().regex(/^[^\s@]+@[^\s@]+$/),
});

// Redeem a used code once.
export const couponRedeemSchema = z.object({
  code: z.string().min(1),
});
