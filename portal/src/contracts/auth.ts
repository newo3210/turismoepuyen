import { z } from "zod";

// Local demo emails may use .local; keep a simple mailbox check.
const mailbox = z.string().regex(/^[^\s@]+@[^\s@]+$/);

// Create provider - admin-only account payload; no public signup.
export const createProviderSchema = z.object({
  email: mailbox,
  displayName: z.string().min(1),
  rubro: z.enum(["stay", "food", "service", "guide"]),
  temporaryPassword: z.string().min(8),
  slug: z.string().min(1).optional(),
});

// Sign-in - email and password only.
export const signInSchema = z.object({
  email: mailbox,
  password: z.string().min(1),
});
