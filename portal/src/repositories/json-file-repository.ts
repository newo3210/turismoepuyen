import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { PortalState } from "../contracts/types";
import { emptyState, normalizePortalState, type PortalRepository } from "./portal-repository";

// JSON file adapter - local demo persistence without Supabase.
export class JsonFilePortalRepository implements PortalRepository {
  kind = "json" as const;

  constructor(private readonly filePath: string) {}

  async load(): Promise<PortalState> {
    try {
      const raw = await readFile(this.filePath, "utf8");
      return normalizePortalState(JSON.parse(raw) as PortalState);
    } catch {
      return emptyState();
    }
  }

  async save(state: PortalState): Promise<void> {
    await mkdir(dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(normalizePortalState(state), null, 2), "utf8");
  }
}
