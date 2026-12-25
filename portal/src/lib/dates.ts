// Night list - stay range uses [checkIn, checkOut) hotel nights.
export function nightsInRange(checkIn: string, checkOut: string): string[] {
  const nights: string[] = [];
  const cursor = new Date(`${checkIn}T00:00:00Z`);
  const end = new Date(`${checkOut}T00:00:00Z`);
  while (cursor < end) {
    nights.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return nights;
}

// Overlap check - true when any requested night is already blocked.
export function rangeOverlaps(checkIn: string, checkOut: string, blocked: Iterable<string>): boolean {
  const blockedSet = blocked instanceof Set ? blocked : new Set(blocked);
  return nightsInRange(checkIn, checkOut).some((night) => blockedSet.has(night));
}

// Price parser - first number in approximate price text, if any.
export function parseApproximatePrice(text: string | null | undefined): number | null {
  if (!text) return null;
  const match = text.replace(/\./g, "").match(/(\d+(?:[.,]\d+)?)/);
  if (!match) return null;
  return Number(match[1].replace(",", "."));
}
