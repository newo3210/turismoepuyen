import { signInSchema } from "../contracts/auth";
import type { PortalState } from "../contracts/types";
import { newId } from "../lib/ids";
import { hashPassword, newSalt, verifyPassword } from "../lib/password";
import type { PortalRepository } from "../repositories/portal-repository";
import { requireProfile } from "./session";

// Auth service - admin-provisioned sign-in, password change, no public signup.
export class AuthService {
  constructor(private readonly repo: PortalRepository) {}

  hasPublicSignup(): boolean {
    return false;
  }

  async signIn(email: string, password: string) {
    const parsed = signInSchema.parse({ email, password });
    const state = await this.repo.load();
    const profile = state.profiles.find((row) => row.email.toLowerCase() === parsed.email.toLowerCase());
    if (
      !profile ||
      !profile.passwordHash ||
      !profile.passwordSalt ||
      !(await verifyPassword(parsed.password, profile.passwordSalt, profile.passwordHash))
    ) {
      throw new Error("Invalid credentials");
    }
    if (profile.status === "disabled") throw new Error("Account disabled");
    if (profile.role === "provider") profile.lastConnectedAt = new Date().toISOString();
    const token = newId("sess");
    state.sessions.push({ token, profileId: profile.id });
    await this.repo.save(state);
    return {
      token,
      role: profile.role,
      providerId: profile.providerId,
      mustChangePassword: profile.mustChangePassword,
      displayName: profile.displayName,
    };
  }

  async openSession(profileId: string) {
    const state = await this.repo.load();
    const profile = state.profiles.find((row) => row.id === profileId);
    if (!profile) throw new Error("Invalid credentials");
    if (profile.status === "disabled") throw new Error("Account disabled");
    if (profile.role === "provider") profile.lastConnectedAt = new Date().toISOString();
    const token = newId("sess");
    state.sessions.push({ token, profileId: profile.id });
    await this.repo.save(state);
    return {
      token,
      role: profile.role,
      providerId: profile.providerId,
      mustChangePassword: profile.mustChangePassword,
      displayName: profile.displayName,
    };
  }

  async markPasswordChanged(token: string) {
    const state = await this.repo.load();
    const profile = requireProfile(state, token);
    profile.mustChangePassword = false;
    await this.repo.save(state);
    return { ok: true };
  }

  async changePassword(token: string, currentPassword: string, nextPassword: string) {
    if (nextPassword.length < 8) throw new Error("Password too short");
    const state = await this.repo.load();
    const profile = requireProfile(state, token);
    if (
      !profile.passwordHash ||
      !profile.passwordSalt ||
      !(await verifyPassword(currentPassword, profile.passwordSalt, profile.passwordHash))
    ) {
      throw new Error("Invalid credentials");
    }
    profile.passwordSalt = newSalt();
    profile.passwordHash = await hashPassword(nextPassword, profile.passwordSalt);
    profile.mustChangePassword = false;
    await this.repo.save(state);
    return { ok: true };
  }

  async signOut(token: string) {
    const state = await this.repo.load();
    state.sessions = state.sessions.filter((row) => row.token !== token);
    await this.repo.save(state);
  }

  async current(token: string) {
    const state = await this.repo.load();
    return requireProfile(state, token);
  }
}

// Demo hash helper - seed accounts with a known temporary password.
export async function withPassword(profile: PortalState["profiles"][number], password: string) {
  profile.passwordSalt = newSalt();
  profile.passwordHash = await hashPassword(password, profile.passwordSalt);
  return profile;
}
