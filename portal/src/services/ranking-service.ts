import { rankingInputSchema } from "../contracts/ranking";
import type { Listing, PortalState, Rubro } from "../contracts/types";

const DAY_MS = 24 * 60 * 60 * 1000;
const CONTACT_WINDOW_DAYS = 90;

// Ranked directory row - score stays internal to ordering.
export type RankedProvider = {
  providerId: string;
  slug: string;
  title: string;
  rubro: Rubro;
  rankScore: number;
};

// Freshness curve - full credit inside the recent window, then linear decay to zero.
function freshness(iso: string | null | undefined, now: Date, fullDays: number, zeroDays: number): number {
  if (!iso) return 0;
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return 0;
  const age = Math.max(0, Math.floor((now.getTime() - then) / DAY_MS));
  if (age <= fullDays) return 1;
  if (age >= zeroDays) return 0;
  return (zeroDays - age) / (zeroDays - fullDays);
}

// UTC day key - contact dedupe uses the calendar day in UTC.
function utcDay(iso: string): string {
  return iso.slice(0, 10);
}

// Window check - ignore contacts older than the ranking window.
function inContactWindow(iso: string, now: Date): boolean {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return false;
  return now.getTime() - then <= CONTACT_WINDOW_DAYS * DAY_MS && then <= now.getTime() + DAY_MS;
}

// Counted contacts - inquiries and channel clicks after same-day dedupe.
export function countedContacts(state: PortalState, providerId: string, now: Date): number {
  const inquiryKeys = new Set<string>();
  for (const inquiry of state.inquiries ?? []) {
    if (inquiry.providerId !== providerId || !inContactWindow(inquiry.createdAt, now)) continue;
    inquiryKeys.add(`${inquiry.email.trim().toLowerCase()}::${utcDay(inquiry.createdAt)}`);
  }
  const clickKeys = new Set<string>();
  for (const click of state.contactClicks ?? []) {
    if (click.providerId !== providerId || !inContactWindow(click.createdAt, now)) continue;
    clickKeys.add(`${click.visitorKey}::${click.channel}::${utcDay(click.createdAt)}`);
  }
  return inquiryKeys.size + clickKeys.size;
}

// Listing completeness - small remainder when activity signals are similar.
function completeness(state: PortalState, listing: Listing): number {
  const hero = (state.photos ?? []).some((photo) => photo.listingId === listing.id && photo.kind === "hero");
  const description = (listing.description || "").trim().length >= 40;
  const price = Boolean((listing.approximatePriceText || "").trim());
  const contact = Boolean(listing.contactPhone || listing.whatsapp || listing.contactEmail);
  return [hero, description, price, contact].filter(Boolean).length / 4;
}

// Pure score - validate ranking inputs, then apply the fixed activity weights.
export function scoreFromRankingInput(input: unknown): number {
  const parsed = rankingInputSchema.parse(input);
  const now = new Date(parsed.now);
  const contactSignal =
    parsed.maxContacts > 0 ? Math.log1p(parsed.countedContacts) / Math.log1p(parsed.maxContacts) : 0;
  return (
    50 * freshness(parsed.contentUpdatedAt, now, 7, 30) +
    25 * freshness(parsed.lastConnectedAt, now, 3, 21) +
    15 * contactSignal +
    10 * parsed.completeness
  );
}

// Provider score - content freshness first, then connection, contacts, and completeness.
export function scoreProvider(state: PortalState, providerId: string, now: Date, maxContacts: number): number {
  const provider = state.providers.find((row) => row.id === providerId);
  const listing = state.listings.find((row) => row.providerId === providerId);
  if (!provider || !listing) return 0;
  const profile = state.profiles.find((row) => row.id === provider.profileId);
  const contacts = countedContacts(state, providerId, now);
  const contactSignal = maxContacts > 0 ? Math.log1p(contacts) / Math.log1p(maxContacts) : 0;
  return (
    50 * freshness(listing.contentUpdatedAt, now, 7, 30) +
    25 * freshness(profile?.lastConnectedAt, now, 3, 21) +
    15 * contactSignal +
    10 * completeness(state, listing)
  );
}

// Rubro ranking - highest activity first, then title and slug.
export function rankRubro(state: PortalState, rubro: Rubro, now: Date = new Date()): RankedProvider[] {
  const providers = state.providers.filter((provider) => provider.rubro === rubro);
  const maxContacts = providers.reduce((max, provider) => Math.max(max, countedContacts(state, provider.id, now)), 0);
  return providers
    .map((provider) => {
      const listing = state.listings.find((row) => row.providerId === provider.id);
      return {
        providerId: provider.id,
        slug: provider.slug,
        title: listing?.title || provider.displayName,
        rubro,
        rankScore: scoreProvider(state, provider.id, now, maxContacts),
      };
    })
    .sort((a, b) => b.rankScore - a.rankScore || a.title.localeCompare(b.title) || a.slug.localeCompare(b.slug));
}

// Content stamp - mark a real microsite edit by the owning provider.
export function stampContentUpdated(state: PortalState, providerId: string, now: Date = new Date()) {
  const listing = state.listings.find((row) => row.providerId === providerId);
  if (listing) listing.contentUpdatedAt = now.toISOString();
}

// Score lookup - directory index and search share the same rubro ranking.
export function rankScoreFor(state: PortalState, providerId: string, now: Date = new Date()): number {
  const provider = state.providers.find((row) => row.id === providerId);
  if (!provider) return 0;
  return rankRubro(state, provider.rubro, now).find((row) => row.providerId === providerId)?.rankScore ?? 0;
}
