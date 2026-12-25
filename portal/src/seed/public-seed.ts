import type { PortalState, Profile } from "../contracts/types";

const CREDENTIAL_KEYS = new Set(["passwordHash", "passwordSalt"]);

// Public profile - login identity without credential material.
export type PublicProfile = Omit<Profile, "passwordHash" | "passwordSalt">;

// Public seed - listings and accounts without hashes or salts.
export type PublicPortalState = Omit<PortalState, "profiles"> & {
  profiles: PublicProfile[];
};

// Strip secrets - drop passwordHash/passwordSalt from any nested JSON value.
export function stripCredentialFields<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripCredentialFields(item)) as T;
  }
  if (value && typeof value === "object") {
    const next: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      if (CREDENTIAL_KEYS.has(key)) continue;
      next[key] = stripCredentialFields(nested);
    }
    return next as T;
  }
  return value;
}

// Public seed payload - world-readable JSON must not include credential fields.
export function publicSeedPayload(state: PortalState): PublicPortalState {
  return stripCredentialFields({
    ...state,
    profiles: state.profiles.map(({ passwordHash: _hash, passwordSalt: _salt, ...profile }) => profile),
  });
}

// Credential sidecar - hashes live only in a non-served file for the local demo.
export function credentialSidecar(state: PortalState) {
  return {
    profiles: state.profiles.map((profile) => ({
      id: profile.id,
      email: profile.email,
      passwordHash: profile.passwordHash,
      passwordSalt: profile.passwordSalt,
      status: profile.status,
      role: profile.role,
      mustChangePassword: profile.mustChangePassword,
    })),
  };
}
