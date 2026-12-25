import type { PortalState } from "../contracts/types";
import { emptyState, type PortalRepository } from "./portal-repository";

// Supabase adapter stub - reads env vars; no live project in this session.
export class SupabasePortalRepository implements PortalRepository {
  kind = "supabase" as const;
  readonly url: string;
  readonly anonKey: string;

  constructor(env: { SUPABASE_URL?: string; SUPABASE_ANON_KEY?: string } = process.env) {
    this.url = env.SUPABASE_URL ?? "";
    this.anonKey = env.SUPABASE_ANON_KEY ?? "";
  }

  isConfigured(): boolean {
    return Boolean(this.url && this.anonKey);
  }

  async load(): Promise<PortalState> {
    if (!this.isConfigured()) {
      throw new Error("Supabase is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY.");
    }
    throw new Error("Supabase adapter is a stub until a live project is provisioned.");
  }

  async save(_state: PortalState): Promise<void> {
    if (!this.isConfigured()) {
      throw new Error("Supabase is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY.");
    }
    throw new Error("Supabase adapter is a stub until a live project is provisioned.");
  }
}

export function unusedEmptyState() {
  return emptyState();
}
