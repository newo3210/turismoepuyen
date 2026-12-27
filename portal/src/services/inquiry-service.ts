import { inquirySchema } from "../contracts/inquiry";
import type { Inquiry } from "../contracts/types";
import { newId } from "../lib/ids";
import { rangeOverlaps } from "../lib/dates";
import type { PortalRepository } from "../repositories/portal-repository";
import { couponQrPayload, couponQrSvg } from "../lib/qr";
import { CouponService } from "./coupon-service";
import { requireReadyProfile } from "./session";

// Inquiry service - contact or stay request; optional clipped coupon use.
export class InquiryService {
  constructor(
    private readonly repo: PortalRepository,
    private readonly coupons: CouponService,
  ) {}

  async submit(input: unknown) {
    const parsed = inquirySchema.parse(input);
    if (this.repo.submitInquiry) {
      const submitted = await this.repo.submitInquiry(parsed);
      return {
        id: submitted.inquiryId,
        providerId: "",
        listingId: "",
        name: parsed.name,
        email: parsed.email.trim().toLowerCase(),
        message: parsed.message,
        checkIn: parsed.checkIn ?? null,
        checkOut: parsed.checkOut ?? null,
        partySize: parsed.partySize ?? null,
        couponClaimId: submitted.claimId,
        status: "pending" as const,
        createdAt: new Date().toISOString(),
        couponCode: submitted.couponCode ?? undefined,
        qrPayload: submitted.couponCode ? couponQrPayload(submitted.couponCode) : undefined,
        qrSvg: submitted.couponCode ? couponQrSvg(submitted.couponCode) : undefined,
      };
    }
    const state = await this.repo.load();
    const provider = state.providers.find((row) => row.slug === parsed.slug);
    if (!provider || provider.status === "disabled" || provider.publishStatus !== "published") {
      throw new Error("Listing unavailable");
    }
    const listing = state.listings.find((row) => row.providerId === provider.id);
    if (!listing || listing.publishStatus !== "published") throw new Error("Listing unavailable");

    if (provider.rubro === "stay") {
      if (!parsed.checkIn || !parsed.checkOut || !parsed.partySize) {
        throw new Error("Stay inquiry requires dates and party size");
      }
      const blocked = state.unavailableDates.filter((row) => row.listingId === listing.id).map((row) => row.date);
      if (rangeOverlaps(parsed.checkIn, parsed.checkOut, blocked)) {
        throw new Error("Stay dates overlap unavailable nights");
      }
    }

    let couponClaimId: string | null = null;
    let couponCode: string | undefined;
    let qrPayload: string | undefined;
    let qrSvg: string | undefined;
    if (parsed.clippedCouponId) {
      const used = this.coupons.applyUse(state, parsed.clippedCouponId, parsed.email, listing.id);
      couponClaimId = used.claim.id;
      couponCode = used.couponCode;
      qrPayload = used.qrPayload;
      qrSvg = used.qrSvg;
    }

    const inquiry: Inquiry = {
      id: newId("inq"),
      providerId: provider.id,
      listingId: listing.id,
      name: parsed.name,
      email: parsed.email.trim().toLowerCase(),
      message: parsed.message,
      checkIn: parsed.checkIn ?? null,
      checkOut: parsed.checkOut ?? null,
      partySize: parsed.partySize ?? null,
      couponClaimId,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    state.inquiries.push(inquiry);
    await this.repo.save(state);
    return { ...inquiry, couponCode, qrPayload, qrSvg };
  }

  async listForActor(token: string) {
    const state = await this.repo.load();
    const profile = requireReadyProfile(state, token);
    if (profile.role === "admin") return state.inquiries;
    return state.inquiries.filter((row) => row.providerId === profile.providerId);
  }
}
