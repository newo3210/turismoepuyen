import { couponRedeemSchema, couponUpsertSchema } from "../contracts/coupon";
import type { Coupon } from "../contracts/types";
import { newCouponCode, newId } from "../lib/ids";
import { couponQrPayload, couponQrSvg } from "../lib/qr";
import type { PortalRepository } from "../repositories/portal-repository";
import { stampContentUpdated } from "./ranking-service";
import { requireOwner, requireReadyProfile } from "./session";

// Coupon service - editor, clip without stock change, unique use, redeem.
export class CouponService {
  constructor(private readonly repo: PortalRepository) {}

  clip(couponId: string) {
    return { couponId, clipped: true };
  }

  async get(couponId: string) {
    const state = await this.repo.load();
    return state.coupons.find((row) => row.id === couponId) ?? null;
  }

  async upsert(token: string, providerId: string, input: unknown) {
    const state = await this.repo.load();
    requireOwner(state, token, providerId);
    const parsed = couponUpsertSchema.parse(input);
    const listing = state.listings.find((row) => row.providerId === providerId);
    if (!listing) throw new Error("Listing not found");
    let coupon = parsed.id ? state.coupons.find((row) => row.id === parsed.id) : undefined;
    if (coupon && coupon.providerId !== providerId) throw new Error("Ownership forbidden");
    const before = coupon
      ? JSON.stringify({ title: coupon.title, conditions: coupon.conditions, expiresAt: coupon.expiresAt, stock: coupon.stock })
      : null;
    if (!coupon) {
      coupon = {
        id: newId("cpn"),
        providerId,
        listingId: listing.id,
        title: parsed.title,
        conditions: parsed.conditions,
        expiresAt: parsed.expiresAt,
        stock: parsed.stock,
      };
      state.coupons.push(coupon);
    } else {
      coupon.title = parsed.title;
      coupon.conditions = parsed.conditions;
      coupon.expiresAt = parsed.expiresAt;
      coupon.stock = parsed.stock;
    }
    const after = JSON.stringify({
      title: coupon.title,
      conditions: coupon.conditions,
      expiresAt: coupon.expiresAt,
      stock: coupon.stock,
    });
    if (before !== after) stampContentUpdated(state, providerId);
    await this.repo.save(state);
    return coupon;
  }

  async useOnInquiry(couponId: string, email: string) {
    const state = await this.repo.load();
    const result = this.applyUse(state, couponId, email);
    await this.repo.save(state);
    return result;
  }

  applyUse(
    state: { coupons: Coupon[]; claims: { couponId: string; email: string; code: string; id: string; redeemedAt: string | null; createdAt: string }[] },
    couponId: string,
    email: string,
    listingId?: string,
  ) {
    const coupon = state.coupons.find((row) => row.id === couponId);
    if (!coupon) throw new Error("Coupon not found");
    if (listingId && coupon.listingId !== listingId) throw new Error("Coupon does not belong to this listing");
    if (coupon.stock <= 0) throw new Error("Coupon stock empty");
    if (new Date(coupon.expiresAt) < new Date()) throw new Error("Coupon expired");
    const normalized = email.trim().toLowerCase();
    if (state.claims.some((row) => row.couponId === couponId && row.email === normalized)) {
      throw new Error("Coupon already used by this email");
    }
    coupon.stock -= 1;
    const claim = {
      id: newId("clm"),
      couponId,
      email: normalized,
      code: newCouponCode(),
      redeemedAt: null,
      createdAt: new Date().toISOString(),
    };
    state.claims.push(claim);
    return {
      claim,
      couponCode: claim.code,
      qrPayload: couponQrPayload(claim.code),
      qrSvg: couponQrSvg(claim.code),
    };
  }

  async redeem(token: string, code: string) {
    const state = await this.repo.load();
    const profile = requireReadyProfile(state, token);
    const parsed = couponRedeemSchema.parse({ code });
    const claim = state.claims.find((row) => row.code === parsed.code);
    if (!claim) throw new Error("Code not found");
    const coupon = state.coupons.find((row) => row.id === claim.couponId);
    if (!coupon) throw new Error("Coupon not found");
    if (profile.role !== "admin" && profile.providerId !== coupon.providerId) {
      throw new Error("Ownership forbidden");
    }
    if (claim.redeemedAt) throw new Error("Code already redeemed");
    claim.redeemedAt = new Date().toISOString();
    await this.repo.save(state);
    return claim;
  }

  async listClaimsForActor(token: string) {
    const state = await this.repo.load();
    const profile = requireReadyProfile(state, token);
    const coupons =
      profile.role === "admin"
        ? state.coupons
        : state.coupons.filter((row) => row.providerId === profile.providerId);
    const ids = new Set(coupons.map((row) => row.id));
    return state.claims
      .filter((claim) => ids.has(claim.couponId))
      .map((claim) => ({
        ...claim,
        title: coupons.find((row) => row.id === claim.couponId)?.title ?? "",
      }));
  }
}
