import type { PortalState, Profile } from "../contracts/types";

// Session lookup - resolves the signed-in profile or throws.
export function requireProfile(state: PortalState, token: string): Profile {
  const session = state.sessions.find((row) => row.token === token);
  if (!session) throw new Error("Not signed in");
  const profile = state.profiles.find((row) => row.id === session.profileId);
  if (!profile) throw new Error("Not signed in");
  if (profile.status === "disabled") throw new Error("Account disabled");
  return profile;
}

// Password gate - editor stays locked until the temporary password is replaced.
export function requireReadyProfile(state: PortalState, token: string): Profile {
  const profile = requireProfile(state, token);
  if (profile.mustChangePassword) {
    throw new Error("Password change required");
  }
  return profile;
}

// Admin gate - provider tokens cannot open admin actions.
export function requireAdmin(state: PortalState, token: string): Profile {
  const profile = requireReadyProfile(state, token);
  if (profile.role !== "admin") throw new Error("Admin access forbidden");
  return profile;
}

// Ownership gate - provider A cannot write provider B.
export function requireOwner(state: PortalState, token: string, providerId: string): Profile {
  const profile = requireReadyProfile(state, token);
  if (profile.role === "admin") return profile;
  if (profile.providerId !== providerId) {
    throw new Error("Ownership forbidden");
  }
  return profile;
}
