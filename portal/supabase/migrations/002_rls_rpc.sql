-- RLS and RPC stubs. Enable RLS in the Supabase dashboard after 001_init.sql.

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

-- Public read: published listings whose provider is active.
create policy listings_public_read on public.listings
  for select using (
    publish_status = 'published'
    and exists (
      select 1 from public.providers p
      where p.id = listings.provider_id
        and p.status = 'active'
        and p.publish_status = 'published'
    )
  );

-- Owners write their own listing rows.
create policy listings_owner_write on public.listings
  for all using (
    exists (
      select 1 from public.providers p
      where p.id = listings.provider_id and p.profile_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.providers p
      where p.id = listings.provider_id and p.profile_id = auth.uid()
    )
  );

-- Coupon use RPC: unique email, stock decrement, issue code.
create or replace function public.use_coupon(p_coupon_id uuid, p_email text)
returns table (claim_id uuid, code text)
language plpgsql
security definer
as $$
declare
  v_stock integer;
  v_code text;
  v_claim uuid;
begin
  select stock into v_stock from public.coupons where id = p_coupon_id for update;
  if v_stock is null then
    raise exception 'coupon not found';
  end if;
  if v_stock <= 0 then
    raise exception 'coupon stock empty';
  end if;
  if exists (
    select 1 from public.coupon_claims
    where coupon_id = p_coupon_id and lower(email) = lower(p_email)
  ) then
    raise exception 'coupon already used by this email';
  end if;
  v_code := 'EPY-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  insert into public.coupon_claims (coupon_id, email, code)
  values (p_coupon_id, lower(p_email), v_code)
  returning id into v_claim;
  update public.coupons set stock = stock - 1 where id = p_coupon_id;
  return query select v_claim, v_code;
end;
$$;

-- Stay confirm RPC: mark inquiry confirmed and block nights.
create or replace function public.confirm_stay_inquiry(p_inquiry_id uuid)
returns void
language plpgsql
security definer
as $$
declare
  v_listing uuid;
  v_in date;
  v_out date;
  v_day date;
begin
  select listing_id, check_in, check_out into v_listing, v_in, v_out
  from public.inquiries where id = p_inquiry_id;
  update public.inquiries set status = 'confirmed' where id = p_inquiry_id;
  if v_in is not null and v_out is not null then
    v_day := v_in;
    while v_day < v_out loop
      insert into public.stay_unavailable_dates (listing_id, date)
      values (v_listing, v_day)
      on conflict do nothing;
      v_day := v_day + 1;
    end loop;
  end if;
end;
$$;
