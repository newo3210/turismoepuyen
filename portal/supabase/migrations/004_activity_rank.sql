-- Activity ranking fields and public contact clicks.
-- Local demo stores the same facts in the JSON snapshot.

alter table public.profiles
  add column if not exists last_connected_at timestamptz;

alter table public.listings
  add column if not exists content_updated_at timestamptz;

create table if not exists public.contact_clicks (
  id uuid primary key default gen_random_uuid(),
  provider_id text not null references public.providers(id),
  channel text not null check (channel in ('whatsapp', 'phone', 'email')),
  visitor_key text not null,
  created_at timestamptz not null default now()
);

create index if not exists contact_clicks_provider_created_idx
  on public.contact_clicks (provider_id, created_at desc);

alter table public.contact_clicks enable row level security;

drop policy if exists contact_clicks_admin_read on public.contact_clicks;
create policy contact_clicks_admin_read on public.contact_clicks
  for select to authenticated
  using (public.is_portal_admin());

-- Freshness curve - full credit inside the recent window, then linear decay to zero.
create or replace function public.activity_freshness(p_at timestamptz, p_full_days integer, p_zero_days integer)
returns double precision
language plpgsql
stable
as $$
declare
  days integer;
begin
  if p_at is null then
    return 0;
  end if;
  days := greatest(0, floor(extract(epoch from (now() - p_at)) / 86400))::integer;
  if days <= p_full_days then
    return 1;
  end if;
  if days >= p_zero_days then
    return 0;
  end if;
  return (p_zero_days - days)::double precision / (p_zero_days - p_full_days);
end;
$$;

-- Public rank scores - slug plus score only; login times and click logs stay private.
create or replace function public.directory_rank_scores()
returns table (slug text, rank_score double precision)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  return query
  with published as (
    select
      p.id as provider_id,
      p.slug,
      p.rubro,
      l.id as listing_id,
      l.title,
      l.description,
      l.approximate_price_text,
      l.contact_phone,
      l.whatsapp,
      l.contact_email,
      l.content_updated_at,
      pr.last_connected_at
    from public.providers p
    join public.listings l on l.provider_id = p.id
    join public.profiles pr on pr.id = p.profile_id
    where p.status = 'active'
      and p.publish_status = 'published'
      and l.publish_status = 'published'
  ),
  contacts as (
    select provider_id, count(*)::integer as counted
    from (
      select i.provider_id, lower(trim(i.email)) || '::' || to_char(i.created_at at time zone 'utc', 'YYYY-MM-DD') as contact_key
      from public.inquiries i
      where i.created_at >= now() - interval '90 days'
      union
      select c.provider_id, c.visitor_key || '::' || c.channel || '::' || to_char(c.created_at at time zone 'utc', 'YYYY-MM-DD')
      from public.contact_clicks c
      where c.created_at >= now() - interval '90 days'
    ) keys
    group by provider_id
  ),
  scored as (
    select
      published.slug,
      published.rubro,
      published.title,
      coalesce(contacts.counted, 0) as counted,
      public.activity_freshness(published.content_updated_at, 7, 30) as content_freshness,
      public.activity_freshness(published.last_connected_at, 3, 21) as login_freshness,
      (
        (case when exists (
          select 1 from public.listing_photos ph
          where ph.listing_id = published.listing_id and ph.kind = 'hero'
        ) then 1 else 0 end)
        + (case when length(trim(published.description)) >= 40 then 1 else 0 end)
        + (case when length(trim(published.approximate_price_text)) > 0 then 1 else 0 end)
        + (case when length(trim(published.contact_phone)) > 0
            or length(trim(published.whatsapp)) > 0
            or length(trim(published.contact_email)) > 0 then 1 else 0 end)
      )::double precision / 4 as completeness
    from published
    left join contacts on contacts.provider_id = published.provider_id
  ),
  maxima as (
    select rubro, max(counted) as max_contacts
    from scored
    group by rubro
  )
  select
    scored.slug,
    (
      50 * scored.content_freshness
      + 25 * scored.login_freshness
      + 15 * case
          when maxima.max_contacts > 0 then ln(1 + scored.counted) / ln(1 + maxima.max_contacts)
          else 0
        end
      + 10 * scored.completeness
    ) as rank_score
  from scored
  join maxima on maxima.rubro = scored.rubro;
end;
$$;

-- Public contact click - same-day visitor/channel repeats count once.
create or replace function public.record_contact_click(p_slug text, p_channel text, p_visitor_key text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_provider_id text;
begin
  if p_channel not in ('whatsapp', 'phone', 'email') then
    raise exception 'Invalid channel';
  end if;
  if length(trim(coalesce(p_visitor_key, ''))) = 0 then
    raise exception 'Visitor key required';
  end if;
  select p.id into v_provider_id
  from public.providers p
  join public.listings l on l.provider_id = p.id
  where p.slug = p_slug
    and p.status = 'active'
    and p.publish_status = 'published'
    and l.publish_status = 'published';
  if v_provider_id is null then
    raise exception 'Provider not found';
  end if;
  if exists (
    select 1
    from public.contact_clicks c
    where c.provider_id = v_provider_id
      and c.channel = p_channel
      and c.visitor_key = p_visitor_key
      and (c.created_at at time zone 'utc')::date = (now() at time zone 'utc')::date
  ) then
    return false;
  end if;
  insert into public.contact_clicks (provider_id, channel, visitor_key)
  values (v_provider_id, p_channel, p_visitor_key);
  return true;
end;
$$;

revoke all on function public.activity_freshness(timestamptz, integer, integer) from public;
revoke all on function public.directory_rank_scores() from public;
revoke all on function public.record_contact_click(text, text, text) from public;
grant execute on function public.directory_rank_scores() to anon, authenticated;
grant execute on function public.record_contact_click(text, text, text) to anon, authenticated;
