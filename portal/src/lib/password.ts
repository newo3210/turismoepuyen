// Salt - random hex that works in Node tests and the browser demo.
export function newSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

// Hash - SHA-256 of salt plus password; local demo only, not a production KDF.
export async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

// Verify - compare the stored hash for a candidate password.
export async function verifyPassword(password: string, salt: string, expected: string): Promise<boolean> {
  return (await hashPassword(password, salt)) === expected;
}
