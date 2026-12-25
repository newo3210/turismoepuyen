-- Service role writes - seed and admin functions use this role, which bypasses RLS but still needs table grants.
grant select, insert, update, delete on public.profiles, public.providers, public.listings, public.listing_beds, public.listing_sectors, public.listing_photos, public.stay_unavailable_dates, public.coupons, public.coupon_claims, public.inquiries to service_role;
grant usage, select on all sequences in schema public to service_role;
