-- RLS, grants, and RPCs for the public portal.

alter table public.profiles enable row level security;
alter table public.providers enable row level security;
alter table public.listings enable row level security;
alter table public.listing_beds enable row level security;
alter table public.listing_sectors enable row level security;
alter table public.listing_photos enable row level security;
alter table public.stay_unavailable_dates enable row level security;
alter table public.coupons enable row level security;
alter table public.coupon_claims enable row level security;
alter table public.inquiries enable row level security;

create or replace function public.is_portal_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and status = 'active'
  );
$$;

create or replace function public.owns_provider(p_provider_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.providers p
    join public.profiles pr on pr.id = p.profile_id
    where p.id = p_provider_id
      and p.profile_id = auth.uid()
      and pr.status = 'active'
      and p.status = 'active'
  );
$$;

create or replace function public.owns_listing(p_listing_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.listings l
    where l.id = p_listing_id
      and public.owns_provider(l.provider_id)
  );
$$;

create or replace function public.listing_is_public(p_listing_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.listings l
    join public.providers p on p.id = l.provider_id
    where l.id = p_listing_id
      and l.publish_status = 'published'
      and p.publish_status = 'published'
      and p.status = 'active'
  );
$$;

revoke all on function public.is_portal_admin() from public;
revoke all on function public.owns_provider(text) from public;
revoke all on function public.owns_listing(text) from public;
revoke all on function public.listing_is_public(text) from public;
grant execute on function public.is_portal_admin() to anon, authenticated;
grant execute on function public.owns_provider(text) to anon, authenticated;
grant execute on function public.owns_listing(text) to anon, authenticated;
grant execute on function public.listing_is_public(text) to anon, authenticated;

drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_portal_admin());

drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));

drop policy if exists profiles_admin_write on public.profiles;
create policy profiles_admin_write on public.profiles
  for all to authenticated
  using (public.is_portal_admin())
  with check (public.is_portal_admin());

drop policy if exists providers_public_read on public.providers;
create policy providers_public_read on public.providers
  for select to anon, authenticated
  using (status = 'active' or public.is_portal_admin() or profile_id = auth.uid());

drop policy if exists providers_admin_write on public.providers;
create policy providers_admin_write on public.providers
  for all to authenticated
  using (public.is_portal_admin())
  with check (public.is_portal_admin());

drop policy if exists providers_owner_update on public.providers;
create policy providers_owner_update on public.providers
  for update to authenticated
  using (public.owns_provider(id))
  with check (public.owns_provider(id));

drop policy if exists listings_public_read on public.listings;
create policy listings_public_read on public.listings
  for select to anon, authenticated
  using (
    public.listing_is_public(id)
    or public.owns_provider(provider_id)
    or public.is_portal_admin()
  );

drop policy if exists listings_owner_write on public.listings;
create policy listings_owner_write on public.listings
  for all to authenticated
  using (public.owns_provider(provider_id) or public.is_portal_admin())
  with check (public.owns_provider(provider_id) or public.is_portal_admin());

drop policy if exists sectors_read on public.listing_sectors;
create policy sectors_read on public.listing_sectors
  for select to anon, authenticated
  using (public.listing_is_public(listing_id) or public.owns_listing(listing_id) or public.is_portal_admin());

drop policy if exists sectors_write on public.listing_sectors;
create policy sectors_write on public.listing_sectors
  for all to authenticated
  using (public.owns_listing(listing_id) or public.is_portal_admin())
  with check (public.owns_listing(listing_id) or public.is_portal_admin());

drop policy if exists beds_read on public.listing_beds;
create policy beds_read on public.listing_beds
  for select to anon, authenticated
  using (public.listing_is_public(listing_id) or public.owns_listing(listing_id) or public.is_portal_admin());

drop policy if exists beds_write on public.listing_beds;
create policy beds_write on public.listing_beds
  for all to authenticated
  using (public.owns_listing(listing_id) or public.is_portal_admin())
  with check (public.owns_listing(listing_id) or public.is_portal_admin());

drop policy if exists photos_read on public.listing_photos;
create policy photos_read on public.listing_photos
  for select to anon, authenticated
  using (public.listing_is_public(listing_id) or public.owns_listing(listing_id) or public.is_portal_admin());

drop policy if exists photos_write on public.listing_photos;
create policy photos_write on public.listing_photos
  for all to authenticated
  using (public.owns_listing(listing_id) or public.is_portal_admin())
  with check (public.owns_listing(listing_id) or public.is_portal_admin());

drop policy if exists dates_read on public.stay_unavailable_dates;
create policy dates_read on public.stay_unavailable_dates
  for select to anon, authenticated
  using (public.listing_is_public(listing_id) or public.owns_listing(listing_id) or public.is_portal_admin());

drop policy if exists dates_write on public.stay_unavailable_dates;
create policy dates_write on public.stay_unavailable_dates
  for all to authenticated
  using (public.owns_listing(listing_id) or public.is_portal_admin())
  with check (public.owns_listing(listing_id) or public.is_portal_admin());

drop policy if exists coupons_read on public.coupons;
create policy coupons_read on public.coupons
  for select to anon, authenticated
  using (public.listing_is_public(listing_id) or public.owns_provider(provider_id) or public.is_portal_admin());

drop policy if exists coupons_write on public.coupons;
create policy coupons_write on public.coupons
  for all to authenticated
  using (public.owns_provider(provider_id) or public.is_portal_admin())
  with check (public.owns_provider(provider_id) or public.is_portal_admin());

drop policy if exists claims_read on public.coupon_claims;
create policy claims_read on public.coupon_claims
  for select to authenticated
  using (
    public.is_portal_admin()
    or exists (
      select 1 from public.coupons c
      where c.id = coupon_claims.coupon_id
        and public.owns_provider(c.provider_id)
    )
  );

drop policy if exists claims_redeem on public.coupon_claims;
create policy claims_redeem on public.coupon_claims
  for update to authenticated
  using (
    public.is_portal_admin()
    or exists (
      select 1 from public.coupons c
      where c.id = coupon_claims.coupon_id
        and public.owns_provider(c.provider_id)
    )
  )
  with check (
    public.is_portal_admin()
    or exists (
      select 1 from public.coupons c
      where c.id = coupon_claims.coupon_id
        and public.owns_provider(c.provider_id)
    )
  );

drop policy if exists inquiries_read on public.inquiries;
create policy inquiries_read on public.inquiries
  for select to authenticated
  using (public.owns_provider(provider_id) or public.is_portal_admin());

drop policy if exists inquiries_owner_update on public.inquiries;
create policy inquiries_owner_update on public.inquiries
  for update to authenticated
  using (public.owns_provider(provider_id) or public.is_portal_admin())
  with check (public.owns_provider(provider_id) or public.is_portal_admin());

grant usage on schema public to anon, authenticated;
grant select on public.providers, public.listings, public.listing_beds, public.listing_sectors, public.listing_photos, public.stay_unavailable_dates, public.coupons to anon, authenticated;
grant select on public.profiles, public.coupon_claims, public.inquiries to authenticated;
grant insert, update, delete on public.listings, public.listing_beds, public.listing_sectors, public.listing_photos, public.stay_unavailable_dates, public.coupons to authenticated;
grant update on public.providers, public.profiles, public.coupon_claims, public.inquiries to authenticated;
grant insert, update, delete on public.providers, public.profiles to authenticated;

create or replace function public.use_coupon(p_coupon_id text, p_email text)
returns table (claim_id text, code text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_coupon public.coupons%rowtype;
  v_code text;
  v_claim text;
begin
  select * into v_coupon from public.coupons where id = p_coupon_id for update;
  if not found then
    raise exception 'coupon not found';
  end if;
  if not public.listing_is_public(v_coupon.listing_id) then
    raise exception 'listing unavailable';
  end if;
  if v_coupon.expires_at < current_date then
    raise exception 'coupon expired';
  end if;
  if v_coupon.stock <= 0 then
    raise exception 'coupon stock empty';
  end if;
  if exists (
    select 1 from public.coupon_claims
    where coupon_id = p_coupon_id and lower(email) = lower(p_email)
  ) then
    raise exception 'coupon already used by this email';
  end if;
  v_code := 'EPY-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  v_claim := 'clm_' || replace(gen_random_uuid()::text, '-', '');
  insert into public.coupon_claims (id, coupon_id, email, code)
  values (v_claim, p_coupon_id, lower(p_email), v_code);
  update public.coupons set stock = stock - 1 where id = p_coupon_id;
  return query select v_claim, v_code;
end;
$$;

create or replace function public.submit_inquiry(
  p_slug text,
  p_name text,
  p_email text,
  p_message text,
  p_check_in date,
  p_check_out date,
  p_party_size integer,
  p_coupon_id text
)
returns table (
  inquiry_id text,
  coupon_code text,
  claim_id text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_provider public.providers%rowtype;
  v_listing public.listings%rowtype;
  v_claim text;
  v_code text;
  v_inquiry text;
  v_day date;
begin
  select * into v_provider from public.providers where slug = p_slug;
  if not found or v_provider.status <> 'active' or v_provider.publish_status <> 'published' then
    raise exception 'listing unavailable';
  end if;
  select * into v_listing from public.listings where provider_id = v_provider.id;
  if not found or v_listing.publish_status <> 'published' then
    raise exception 'listing unavailable';
  end if;
  if v_provider.rubro = 'stay' then
    if p_check_in is null or p_check_out is null or p_party_size is null then
      raise exception 'stay inquiry requires dates and party size';
    end if;
    if p_check_out <= p_check_in then
      raise exception 'stay dates overlap unavailable nights';
    end if;
    v_day := p_check_in;
    while v_day < p_check_out loop
      if exists (
        select 1 from public.stay_unavailable_dates
        where listing_id = v_listing.id and date = v_day
      ) then
        raise exception 'stay dates overlap unavailable nights';
      end if;
      v_day := v_day + 1;
    end loop;
  end if;
  if p_coupon_id is not null and p_coupon_id <> '' then
    select c.claim_id, c.code into v_claim, v_code
    from public.use_coupon(p_coupon_id, p_email) as c;
  end if;
  v_inquiry := 'inq_' || replace(gen_random_uuid()::text, '-', '');
  insert into public.inquiries (
    id, provider_id, listing_id, name, email, message, check_in, check_out, party_size, coupon_claim_id, status
  ) values (
    v_inquiry, v_provider.id, v_listing.id, p_name, lower(p_email), p_message, p_check_in, p_check_out, p_party_size, v_claim, 'pending'
  );
  return query select v_inquiry, v_code, v_claim;
end;
$$;

create or replace function public.confirm_stay_inquiry(p_inquiry_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inquiry public.inquiries%rowtype;
  v_day date;
begin
  select * into v_inquiry from public.inquiries where id = p_inquiry_id;
  if not found then
    raise exception 'inquiry not found';
  end if;
  if not (public.owns_provider(v_inquiry.provider_id) or public.is_portal_admin()) then
    raise exception 'ownership forbidden';
  end if;
  update public.inquiries set status = 'confirmed' where id = p_inquiry_id;
  if v_inquiry.check_in is not null and v_inquiry.check_out is not null then
    v_day := v_inquiry.check_in;
    while v_day < v_inquiry.check_out loop
      insert into public.stay_unavailable_dates (listing_id, date)
      values (v_inquiry.listing_id, v_day)
      on conflict do nothing;
      v_day := v_day + 1;
    end loop;
  end if;
end;
$$;

revoke all on function public.use_coupon(text, text) from public;
revoke all on function public.submit_inquiry(text, text, text, text, date, date, integer, text) from public;
revoke all on function public.confirm_stay_inquiry(text) from public;
grant execute on function public.use_coupon(text, text) to anon, authenticated;
grant execute on function public.submit_inquiry(text, text, text, text, date, date, integer, text) to anon, authenticated;
grant execute on function public.confirm_stay_inquiry(text) to authenticated;

drop policy if exists listing_media_public_read on storage.objects;
create policy listing_media_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'listing-media');

drop policy if exists listing_media_owner_insert on storage.objects;
create policy listing_media_owner_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'listing-media'
    and (
      public.is_portal_admin()
      or public.owns_provider(split_part(name, '/', 1))
    )
  );

drop policy if exists listing_media_owner_update on storage.objects;
create policy listing_media_owner_update on storage.objects
  for update to authenticated
  using (
    bucket_id = 'listing-media'
    and (
      public.is_portal_admin()
      or public.owns_provider(split_part(name, '/', 1))
    )
  )
  with check (
    bucket_id = 'listing-media'
    and (
      public.is_portal_admin()
      or public.owns_provider(split_part(name, '/', 1))
    )
  );

drop policy if exists listing_media_owner_delete on storage.objects;
create policy listing_media_owner_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'listing-media'
    and (
      public.is_portal_admin()
      or public.owns_provider(split_part(name, '/', 1))
    )
  );
