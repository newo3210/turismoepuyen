import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { PortalState } from "../contracts/types";
import { emptyState, type PortalRepository } from "./portal-repository";
import {
  listingRow,
  mapBed,
  mapClaim,
  mapCoupon,
  mapInquiry,
  mapListing,
  mapPhoto,
  mapProfile,
  mapProvider,
  mapSector,
} from "./supabase-map";

const SESSION_TOKEN = "supabase";

// Supabase adapter - shared Postgres, Auth, and Storage for the public portal.
export class SupabasePortalRepository implements PortalRepository {
  kind = "supabase" as const;
  readonly client: SupabaseClient;
  private snapshot: PortalState = emptyState();

  constructor(url: string, anonKey: string) {
    this.client = createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    });
  }

  async load(): Promise<PortalState> {
    const state = emptyState();
    const { data: auth } = await this.client.auth.getUser();
    const userId = auth.user?.id ?? null;

    const providers = await this.select("providers");
    state.providers = providers.map(mapProvider);

    const listings = await this.select("listings");
    state.listings = listings.map(mapListing);
    const listingIds = state.listings.map((row) => row.id);

    if (listingIds.length) {
      state.photos = (await this.selectIn("listing_photos", "listing_id", listingIds)).map(mapPhoto);
      state.sectors = (await this.selectIn("listing_sectors", "listing_id", listingIds)).map(mapSector);
      state.beds = (await this.selectIn("listing_beds", "listing_id", listingIds)).map(mapBed);
      state.unavailableDates = (await this.selectIn("stay_unavailable_dates", "listing_id", listingIds)).map((row) => ({
        listingId: String(row.listing_id),
        date: String(row.date),
      }));
      state.coupons = (await this.selectIn("coupons", "listing_id", listingIds)).map(mapCoupon);
    }

    if (userId) {
      const profiles = await this.select("profiles");
      const providerByProfile = new Map(state.providers.map((row) => [row.profileId, row.id]));
      state.profiles = profiles.map((row) => mapProfile(row, providerByProfile.get(String(row.id)) ?? null));
      const me = state.profiles.find((row) => row.id === userId);
      if (me) state.sessions = [{ token: SESSION_TOKEN, profileId: me.id }];
      if (me?.role === "admin" || me?.providerId) {
        state.claims = (await this.select("coupon_claims")).map(mapClaim);
        state.inquiries = (await this.select("inquiries")).map(mapInquiry);
      }
    }

    this.snapshot = structuredClone(state);
    return structuredClone(state);
  }

  async save(state: PortalState): Promise<void> {
    const previous = this.snapshot;
    const me = state.profiles.find((row) => row.id === state.sessions[0]?.profileId);
    if (!me) return;

    const previousMe = previous.profiles.find((row) => row.id === me.id);
    if (me.lastConnectedAt && me.lastConnectedAt !== previousMe?.lastConnectedAt) {
      const { error } = await this.client.from("profiles").update({ last_connected_at: me.lastConnectedAt }).eq("id", me.id);
      if (error && !/last_connected_at/i.test(error.message)) throw new Error(error.message);
    }

    if (me.role === "admin") {
      await this.saveAdmin(state, previous);
    }
    const providerIds =
      me.role === "admin" ? state.providers.map((row) => row.id) : me.providerId ? [me.providerId] : [];
    for (const providerId of providerIds) {
      await this.saveProviderGraph(state, previous, providerId);
    }
    this.snapshot = structuredClone(state);
  }

  async submitInquiry(input: {
    slug: string;
    name: string;
    email: string;
    message: string;
    checkIn?: string;
    checkOut?: string;
    partySize?: number;
    clippedCouponId?: string;
  }) {
    const { data, error } = await this.client.rpc("submit_inquiry", {
      p_slug: input.slug,
      p_name: input.name,
      p_email: input.email,
      p_message: input.message,
      p_check_in: input.checkIn ?? null,
      p_check_out: input.checkOut ?? null,
      p_party_size: input.partySize ?? null,
      p_coupon_id: input.clippedCouponId ?? null,
    });
    if (error) throw new Error(error.message);
    const row = Array.isArray(data) ? data[0] : data;
    return {
      inquiryId: String(row?.inquiry_id ?? ""),
      couponCode: row?.coupon_code ? String(row.coupon_code) : null,
      claimId: row?.claim_id ? String(row.claim_id) : null,
    };
  }

  async confirmStay(inquiryId: string) {
    const { error } = await this.client.rpc("confirm_stay_inquiry", { p_inquiry_id: inquiryId });
    if (error) throw new Error(error.message);
  }

  async createProviderAccount(input: {
    email: string;
    displayName: string;
    rubro: string;
    temporaryPassword: string;
    slug?: string;
  }) {
    await this.invokeAdmin({ action: "create", ...input });
  }

  async resetProviderPassword(providerId: string, temporaryPassword: string) {
    await this.invokeAdmin({ action: "reset", providerId, temporaryPassword });
  }

  async setProviderAccountStatus(providerId: string, status: "active" | "disabled") {
    await this.invokeAdmin({ action: "status", providerId, status });
  }

  // Public contact click - anonymous visitors persist ranking clicks through the RPC.
  async recordContactClick(input: { slug: string; channel: "whatsapp" | "phone" | "email"; visitorKey: string }) {
    const { data, error } = await this.client.rpc("record_contact_click", {
      p_slug: input.slug,
      p_channel: input.channel,
      p_visitor_key: input.visitorKey,
    });
    if (error) {
      if (/record_contact_click|schema cache|Could not find the function/i.test(error.message)) return { counted: false };
      throw new Error(error.message);
    }
    return { counted: Boolean(data) };
  }

  // Provider connection stamp - ranking uses last sign-in, not content edits.
  async markConnected() {
    const { data } = await this.client.auth.getUser();
    if (!data.user) throw new Error("Not signed in");
    const { error } = await this.client
      .from("profiles")
      .update({ last_connected_at: new Date().toISOString() })
      .eq("id", data.user.id);
    if (error && !/last_connected_at/i.test(error.message)) throw new Error(error.message);
  }

  async markPasswordChanged() {
    const { data } = await this.client.auth.getUser();
    if (!data.user) throw new Error("Not signed in");
    const { error } = await this.client.from("profiles").update({ must_change_password: false }).eq("id", data.user.id);
    if (error) throw new Error(error.message);
  }

  async uploadDataUrl(providerId: string, kind: string, dataUrl: string) {
    const blob = await (await fetch(dataUrl)).blob();
    const objectPath = `${providerId}/${kind}/${crypto.randomUUID()}.jpg`;
    const { error } = await this.client.storage.from("listing-media").upload(objectPath, blob, {
      contentType: "image/jpeg",
      upsert: true,
    });
    if (error) throw new Error(error.message);
    return this.client.storage.from("listing-media").getPublicUrl(objectPath).data.publicUrl;
  }

  private async saveAdmin(state: PortalState, previous: PortalState) {
    for (const provider of state.providers) {
      const before = previous.providers.find((row) => row.id === provider.id);
      if (
        !before ||
        before.status !== provider.status ||
        before.publishStatus !== provider.publishStatus ||
        before.adminUnpublished !== provider.adminUnpublished
      ) {
        const { error } = await this.client
          .from("providers")
          .update({
            status: provider.status,
            publish_status: provider.publishStatus,
            admin_unpublished: provider.adminUnpublished,
          })
          .eq("id", provider.id);
        if (error) throw new Error(error.message);
      }
    }
    for (const profile of state.profiles) {
      const before = previous.profiles.find((row) => row.id === profile.id);
      if (before && before.status !== profile.status) {
        const { error } = await this.client.from("profiles").update({ status: profile.status }).eq("id", profile.id);
        if (error) throw new Error(error.message);
      }
    }
  }

  private async saveProviderGraph(state: PortalState, previous: PortalState, providerId: string) {
    const provider = state.providers.find((row) => row.id === providerId);
    const listing = state.listings.find((row) => row.providerId === providerId);
    if (!provider || !listing) return;

    const beforeProvider = previous.providers.find((row) => row.id === providerId);
    if (
      beforeProvider &&
      (beforeProvider.publishStatus !== provider.publishStatus || beforeProvider.adminUnpublished !== provider.adminUnpublished)
    ) {
      const { error } = await this.client
        .from("providers")
        .update({
          publish_status: provider.publishStatus,
          admin_unpublished: provider.adminUnpublished,
        })
        .eq("id", provider.id);
      if (error) throw new Error(error.message);
    }

    const row = listingRow(listing);
    let { error: listingError } = await this.client.from("listings").upsert(row);
    if (listingError && /content_updated_at/i.test(listingError.message)) {
      const { content_updated_at: _ignored, ...withoutRank } = row;
      ({ error: listingError } = await this.client.from("listings").upsert(withoutRank));
    }
    if (listingError) throw new Error(listingError.message);

    await this.replaceChildren("listing_sectors", listing.id, state.sectors.filter((row) => row.listingId === listing.id).map((row) => ({
      id: row.id,
      listing_id: row.listingId,
      sector_type: row.sectorType,
      label: row.label,
      bed_note: row.bedNote,
      sort: row.sort,
    })));
    await this.replaceChildren("listing_beds", listing.id, state.beds.filter((row) => row.listingId === listing.id && row.quantity > 0).map((row) => ({
      id: row.id,
      listing_id: row.listingId,
      bed_type: row.bedType,
      quantity: row.quantity,
      sector_id: row.sectorId,
    })));

    const photos = [];
    for (const photo of state.photos.filter((row) => row.listingId === listing.id)) {
      const path = photo.path.startsWith("data:image")
        ? await this.uploadDataUrl(providerId, photo.kind, photo.path)
        : photo.path;
      photo.path = path;
      photos.push({
        id: photo.id,
        listing_id: photo.listingId,
        path,
        sort: photo.sort,
        kind: photo.kind,
        hero_rank: photo.heroRank,
        sector_id: photo.sectorId,
        promo_text: photo.promoText,
      });
    }
    await this.replaceChildren("listing_photos", listing.id, photos);

    const dates = state.unavailableDates.filter((row) => row.listingId === listing.id);
    const { error: deleteDates } = await this.client.from("stay_unavailable_dates").delete().eq("listing_id", listing.id);
    if (deleteDates) throw new Error(deleteDates.message);
    if (dates.length) {
      const { error } = await this.client.from("stay_unavailable_dates").insert(
        dates.map((row) => ({ listing_id: row.listingId, date: row.date })),
      );
      if (error) throw new Error(error.message);
    }

    for (const coupon of state.coupons.filter((row) => row.providerId === providerId)) {
      const { error } = await this.client.from("coupons").upsert({
        id: coupon.id,
        provider_id: coupon.providerId,
        listing_id: coupon.listingId,
        title: coupon.title,
        conditions: coupon.conditions,
        expires_at: coupon.expiresAt,
        stock: coupon.stock,
      });
      if (error) throw new Error(error.message);
    }

    for (const claim of state.claims) {
      const before = previous.claims.find((row) => row.id === claim.id);
      if (before && !before.redeemedAt && claim.redeemedAt) {
        const { error } = await this.client.from("coupon_claims").update({ redeemed_at: claim.redeemedAt }).eq("id", claim.id);
        if (error) throw new Error(error.message);
      }
    }

    for (const inquiry of state.inquiries.filter((row) => row.providerId === providerId)) {
      const before = previous.inquiries.find((row) => row.id === inquiry.id);
      if (before && before.status !== inquiry.status && inquiry.status === "declined") {
        const { error } = await this.client.from("inquiries").update({ status: inquiry.status }).eq("id", inquiry.id);
        if (error) throw new Error(error.message);
      }
    }
  }

  private async replaceChildren(table: string, listingId: string, rows: Record<string, unknown>[]) {
    const { error: deleteError } = await this.client.from(table).delete().eq("listing_id", listingId);
    if (deleteError) throw new Error(deleteError.message);
    if (!rows.length) return;
    const { error } = await this.client.from(table).insert(rows);
    if (error) throw new Error(error.message);
  }

  private async select(table: string) {
    const { data, error } = await this.client.from(table).select("*");
    if (error) throw new Error(error.message);
    return (data ?? []) as Record<string, unknown>[];
  }

  private async selectIn(table: string, column: string, ids: string[]) {
    const { data, error } = await this.client.from(table).select("*").in(column, ids);
    if (error) throw new Error(error.message);
    return (data ?? []) as Record<string, unknown>[];
  }

  private async invokeAdmin(body: Record<string, unknown>) {
    const { data, error } = await this.client.functions.invoke("admin-accounts", { body });
    if (error) throw new Error(error.message);
    if (data?.error) throw new Error(String(data.error));
  }
}

export function unusedSupabaseRepository() {
  return SupabasePortalRepository;
}
