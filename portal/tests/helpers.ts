import { createPortalApp } from "../src/app";
import { MemoryPortalRepository } from "../src/repositories/memory-repository";

// Test app factory - in-memory store plus two providers and one admin.
export async function createTestApp() {
  const repo = new MemoryPortalRepository();
  const app = createPortalApp(repo);
  await app.seedDemoAccounts();
  return { repo, app };
}

export const ADMIN = {
  email: "turismo@local",
  password: "AdminDemo2026!",
};

export const PROVIDER_A = {
  email: "amaike@local",
  password: "CambioDemo2026!",
};

export const PROVIDER_B = {
  email: "cabure@local",
  password: "CambioDemo2026!",
};
