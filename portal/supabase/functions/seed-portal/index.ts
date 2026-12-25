import { createClient } from "jsr:@supabase/supabase-js@2";

// One-shot seed - runs only while the portal has no profiles.
Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "POST required" }, 405);
  const url = Deno.env.get("SUPABASE_URL") ?? "";
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const admin = createClient(url, service);
  const existing = await admin.from("profiles").select("id", { count: "exact", head: true });
  if ((existing.count ?? 0) > 0) return json({ error: "Already seeded" }, 409);

  const body = await req.json();
  const accounts = body.accounts as Array<{
    profileId: string;
    email: string;
    password: string;
    role: "admin" | "provider";
    displayName: string;
    mustChangePassword: boolean;
  }>;
  const idMap = new Map<string, string>();

  for (const account of accounts) {
    const created = await admin.auth.admin.createUser({
      email: account.email,
      password: account.password,
      email_confirm: true,
    });
    if (created.error || !created.data.user) {
      return json({ error: created.error?.message ?? `Could not create ${account.email}` }, 400);
    }
    idMap.set(account.profileId, created.data.user.id);
    const inserted = await admin.from("profiles").insert({
      id: created.data.user.id,
      email: account.email,
      role: account.role,
      status: "active",
      must_change_password: account.mustChangePassword,
      display_name: account.displayName,
    });
    if (inserted.error) return json({ error: inserted.error.message }, 400);
  }

  const providers = (body.providers as Array<Record<string, unknown>>).map((row) => ({
    id: row.id,
    profile_id: idMap.get(String(row.profileId)),
    slug: row.slug,
    rubro: row.rubro,
    legacy_id: row.legacyId,
    status: row.status,
    publish_status: row.publishStatus,
    admin_unpublished: row.adminUnpublished,
    display_name: row.displayName,
  }));
  const providerInsert = await admin.from("providers").insert(providers);
  if (providerInsert.error) return json({ error: providerInsert.error.message }, 400);

  const listings = (body.listings as Array<Record<string, unknown>>).map((row) => ({
    id: row.id,
    provider_id: row.providerId,
    title: row.title,
    description: row.description,
    host_name: row.hostName,
    host_avatar_path: row.hostAvatarPath,
    host_avatar_url: row.hostAvatarUrl,
    approximate_price_text: row.approximatePriceText,
    currency_hint: row.currencyHint,
    contact_email: row.contactEmail,
    contact_phone: row.contactPhone,
    whatsapp: row.whatsapp,
    lat: row.lat,
    lng: row.lng,
    zone: row.zone,
    address: row.address,
    property_type: row.propertyType,
    place_type: row.placeType,
    max_guests: row.maxGuests,
    bedroom_count: row.bedroomCount,
    bathroom_count: row.bathroomCount,
    pets: row.pets,
    family_ok: row.familyOk,
    free_cancellation: row.freeCancellation,
    self_checkin: row.selfCheckin,
    host_languages: row.hostLanguages,
    location_highlights: row.locationHighlights,
    amenity_ids: row.amenityIds,
    offering_ids: row.offeringIds,
    amenity_extras: row.amenityExtras,
    offering_extras: row.offeringExtras,
    categories: row.categories,
    publish_status: row.publishStatus,
  }));
  const listingInsert = await admin.from("listings").insert(listings);
  if (listingInsert.error) return json({ error: listingInsert.error.message }, 400);

  const photos = (body.photos as Array<Record<string, unknown>>).map((row) => ({
    id: row.id,
    listing_id: row.listingId,
    path: row.path,
    sort: row.sort,
    kind: row.kind,
    hero_rank: row.heroRank,
    sector_id: row.sectorId,
    promo_text: row.promoText,
  }));
  if (photos.length) {
    const photoInsert = await admin.from("listing_photos").insert(photos);
    if (photoInsert.error) return json({ error: photoInsert.error.message }, 400);
  }

  const beds = (body.beds as Array<Record<string, unknown>>).map((row) => ({
    id: row.id,
    listing_id: row.listingId,
    bed_type: row.bedType,
    quantity: row.quantity,
    sector_id: row.sectorId,
  }));
  if (beds.length) {
    const bedInsert = await admin.from("listing_beds").insert(beds);
    if (bedInsert.error) return json({ error: bedInsert.error.message }, 400);
  }

  const coupons = (body.coupons as Array<Record<string, unknown>>).map((row) => ({
    id: row.id,
    provider_id: row.providerId,
    listing_id: row.listingId,
    title: row.title,
    conditions: row.conditions,
    expires_at: row.expiresAt,
    stock: row.stock,
  }));
  if (coupons.length) {
    const couponInsert = await admin.from("coupons").insert(coupons);
    if (couponInsert.error) return json({ error: couponInsert.error.message }, 400);
  }

  return json({ ok: true, profiles: accounts.length, providers: providers.length, listings: listings.length });
});

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
