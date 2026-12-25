import type { PortalState } from "../contracts/types";
import { MemoryPortalRepository } from "../repositories/memory-repository";
import { normalizePortalState } from "../repositories/portal-repository";
import { stripCredentialFields } from "../seed/public-seed";

export const STORAGE_KEY = "turismo-epuyen-portal-state-v3";
const SESSION_KEY = "turismo-epuyen-portal-session";

// Browser store - seed JSON plus localStorage so the demo works without Supabase.
export async function loadBrowserRepository(): Promise<MemoryPortalRepository> {
  const cached = localStorage.getItem(STORAGE_KEY);
  if (cached) {
    const state = normalizePortalState(JSON.parse(cached) as PortalState);
    hydrateProfiles(state);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(publicBrowserState(state)));
    return new MemoryPortalRepository(state);
  }
  const response = await fetch("/portal-data/seed.json");
  if (!response.ok) throw new Error("No se pudo cargar el padrón local");
  const state = normalizePortalState((await response.json()) as PortalState);
  hydrateProfiles(state);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(publicBrowserState(state)));
  return new MemoryPortalRepository(state);
}

function hydrateProfiles(state: PortalState) {
  for (const profile of state.profiles) {
    profile.passwordHash = "";
    profile.passwordSalt = "";
  }
  for (const provider of state.providers) {
    provider.adminUnpublished = Boolean(provider.adminUnpublished);
  }
}

// Public browser snapshot - keep listings locally without persisting password hashes.
function publicBrowserState(state: PortalState): PortalState {
  return stripCredentialFields(structuredClone(state)) as PortalState;
}

// Persist wrapper - write the snapshot after mutating calls from the UI.
export function persistRepository(repo: MemoryPortalRepository) {
  const original = repo.save.bind(repo);
  repo.save = async (state: PortalState) => {
    await original(state);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(publicBrowserState(state)));
  };
  return repo;
}

export function saveSession(token: string) {
  sessionStorage.setItem(SESSION_KEY, token);
}

export function readSession(): string | null {
  return sessionStorage.getItem(SESSION_KEY);
}

export function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

export function resetDemoState() {
  localStorage.removeItem(STORAGE_KEY);
}
