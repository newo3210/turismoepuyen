// Coupon view - listing rubro label and the coupon id carried from the home banner.
export function couponTypeLabel(rubro: string): string {
  if (rubro === "stay") return "Alojamiento";
  if (rubro === "food") return "Gastronomía";
  if (rubro === "service") return "Servicio";
  if (rubro === "guide") return "Guía";
  return "Cupón";
}

// Requested coupon - query value from the home banner click.
export function requestedCouponId(search: string): string | null {
  const id = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search).get("cupon");
  return id && id.trim() ? id.trim() : null;
}
