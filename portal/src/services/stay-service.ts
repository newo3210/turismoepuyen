import type { PortalRepository } from "../repositories/portal-repository";
import { nightsInRange } from "../lib/dates";
import { stampContentUpdated } from "./ranking-service";
import { requireOwner } from "./session";

// Stay service - calendar blocks and confirm/decline for stay inquiries.
export class StayService {
  constructor(private readonly repo: PortalRepository) {}

  async setUnavailable(token: string, providerId: string, dates: string[]) {
    const state = await this.repo.load();
    requireOwner(state, token, providerId);
    const listing = state.listings.find((row) => row.providerId === providerId);
    if (!listing) throw new Error("Listing not found");
    const provider = state.providers.find((row) => row.id === providerId);
    if (provider?.rubro !== "stay") throw new Error("Calendar is stay-only");
    let changed = false;
    for (const date of dates) {
      if (!state.unavailableDates.some((row) => row.listingId === listing.id && row.date === date)) {
        state.unavailableDates.push({ listingId: listing.id, date });
        changed = true;
      }
    }
    if (changed) stampContentUpdated(state, providerId);
    await this.repo.save(state);
  }

  async decide(token: string, providerId: string, inquiryId: string, decision: "confirmed" | "declined") {
    const state = await this.repo.load();
    requireOwner(state, token, providerId);
    const inquiry = state.inquiries.find((row) => row.id === inquiryId && row.providerId === providerId);
    if (!inquiry) throw new Error("Inquiry not found");
    inquiry.status = decision;
    if (decision === "confirmed" && this.repo.confirmStay) {
      await this.repo.confirmStay(inquiryId);
      return inquiry;
    }
    if (decision === "confirmed" && inquiry.checkIn && inquiry.checkOut) {
      const listing = state.listings.find((row) => row.providerId === providerId);
      if (listing) {
        let changed = false;
        for (const date of nightsInRange(inquiry.checkIn, inquiry.checkOut)) {
          if (!state.unavailableDates.some((row) => row.listingId === listing.id && row.date === date)) {
            state.unavailableDates.push({ listingId: listing.id, date });
            changed = true;
          }
        }
        if (changed) stampContentUpdated(state, providerId);
      }
    }
    await this.repo.save(state);
    return inquiry;
  }
}
