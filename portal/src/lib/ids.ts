// Id helper - short unique tokens for local demo records.
export function newId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

// Coupon code - human-readable unique claim code.
export function newCouponCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "EPY-";
  for (let i = 0; i < 8; i += 1) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return code;
}

// Slug helper - directory ids stay URL-safe.
export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Unique slug - keep the base when free; otherwise suffix the rubro.
export function uniqueProviderSlug(base: string, rubro: string, taken: Iterable<string>): string {
  const used = taken instanceof Set ? taken : new Set(taken);
  if (!used.has(base)) return base;
  const withRubro = `${base}-${rubro}`;
  if (!used.has(withRubro)) return withRubro;
  let index = 2;
  while (used.has(`${withRubro}-${index}`)) index += 1;
  return `${withRubro}-${index}`;
}
