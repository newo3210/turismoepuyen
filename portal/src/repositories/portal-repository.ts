import type { PortalState } from "../contracts/types";

// Portal repository port - load and persist the full local snapshot.
export type PortalRepository = {
  kind: "memory" | "json" | "supabase";
  load(): Promise<PortalState>;
  save(state: PortalState): Promise<void>;
  submitInquiry?(input: {
    slug: string;
    name: string;
    email: string;
    message: string;
    checkIn?: string;
    checkOut?: string;
    partySize?: number;
    clippedCouponId?: string;
  }): Promise<{ inquiryId: string; couponCode: string | null; claimId: string | null }>;
  confirmStay?(inquiryId: string): Promise<void>;
  createProviderAccount?(input: {
    email: string;
    displayName: string;
    rubro: string;
    temporaryPassword: string;
    slug?: string;
  }): Promise<void>;
  resetProviderPassword?(providerId: string, temporaryPassword: string): Promise<void>;
  setProviderAccountStatus?(providerId: string, status: "active" | "disabled"): Promise<void>;
  recordContactClick?(input: { slug: string; channel: "whatsapp" | "phone" | "email"; visitorKey: string }): Promise<{ counted: boolean }>;
  markConnected?(): Promise<void>;
};

// Empty snapshot - used by tests and first boot.
export function emptyState(): PortalState {
  return {
    profiles: [],
    providers: [],
    listings: [],
    photos: [],
    sectors: [],
    beds: [],
    unavailableDates: [],
    inquiries: [],
    coupons: [],
    claims: [],
    sessions: [],
    contactClicks: [],
  };
}

// Snapshot normalize - older demo JSON may miss activity fields added later.
export function normalizePortalState(state: PortalState): PortalState {
  state.contactClicks = Array.isArray(state.contactClicks) ? state.contactClicks : [];
  for (const profile of state.profiles ?? []) {
    if (profile.lastConnectedAt === undefined) profile.lastConnectedAt = null;
  }
  for (const listing of state.listings ?? []) {
    if (listing.contentUpdatedAt === undefined) listing.contentUpdatedAt = null;
  }
  return state;
}
