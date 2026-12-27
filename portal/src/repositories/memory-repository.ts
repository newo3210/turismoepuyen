import type { PortalState } from "../contracts/types";
import { emptyState, normalizePortalState, type PortalRepository } from "./portal-repository";

// In-memory adapter - unit tests and browser demo clone this snapshot.
export class MemoryPortalRepository implements PortalRepository {
  kind = "memory" as const;
  private state: PortalState;

  constructor(initial?: PortalState) {
    this.state = normalizePortalState(structuredClone(initial ?? emptyState()));
  }

  async load(): Promise<PortalState> {
    return normalizePortalState(structuredClone(this.state));
  }

  async save(state: PortalState): Promise<void> {
    this.state = normalizePortalState(structuredClone(state));
  }
}
