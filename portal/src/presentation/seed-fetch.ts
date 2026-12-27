import type { PortalState } from "../contracts/types";
import { currentPathname, seedJsonCandidates } from "./site-path";

// Public seed fetch - local /portal-data first, then the static Pages copy.
export async function fetchPublicSeed(): Promise<PortalState> {
  for (const url of seedJsonCandidates(currentPathname())) {
    const response = await fetch(url);
    if (response.ok) return (await response.json()) as PortalState;
  }
  throw new Error("No se pudo cargar el padrón local");
}
