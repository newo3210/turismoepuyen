import type { PortalState } from "../contracts/types";

// Portal repository port - load and persist the full local snapshot.
export type PortalRepository = {
  kind: "memory" | "json" | "supabase";
  load(): Promise<PortalState>;
  save(state: PortalState): Promise<void>;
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
  };
}
