-- Provider portal schema. Text ids match the app seed; profile ids are Auth user uuids.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  role text not null check (role in ('admin', 'provider')),
  status text not null default 'active' check (status in ('active', 'disabled')),
  must_change_password boolean not null default true,
  display_name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.providers (
  id text primary key,
  profile_id uuid not null unique references public.profiles (id) on delete cascade,
  slug text not null unique,
  rubro text not null check (rubro in ('stay', 'food', 'service', 'guide')),
  legacy_id text,
  status text not null default 'active' check (status in ('active', 'disabled')),
  publish_status text not null default 'unpublished' check (publish_status in ('published', 'unpublished')),
  admin_unpublished boolean not null default false,
  display_name text not null
);

create table if not exists public.listings (
  id text primary key,
  provider_id text not null unique references public.providers (id) on delete cascade,
  title text not null,
  description text not null default '',
  host_name text not null default '',
  host_avatar_path text,
  host_avatar_url text,
  approximate_price_text text not null default '',
  currency_hint text not null default 'ARS',
  contact_email text not null default '',
  contact_phone text not null default '',
  whatsapp text not null default '',
  lat double precision,
  lng double precision,
  zone text not null default '',
  address text not null default '',
  property_type text,
  place_type text,
  max_guests integer,
  bedroom_count integer,
  bathroom_count integer,
  pets boolean not null default false,
  family_ok boolean not null default false,
  free_cancellation boolean not null default false,
  self_checkin boolean not null default false,
  host_languages text[] not null default '{}',
  location_highlights text[] not null default '{}',
  amenity_ids text[] not null default '{}',
  offering_ids text[] not null default '{}',
  amenity_extras text[] not null default '{}',
  offering_extras text[] not null default '{}',
  categories text[] not null default '{}',
  publish_status text not null default 'unpublished' check (publish_status in ('published', 'unpublished')),
  updated_at timestamptz not null default now()
);

create table if not exists public.listing_sectors (
  id text primary key,
  listing_id text not null references public.listings (id) on delete cascade,
  sector_type text not null,
  label text not null,
  bed_note text,
  sort integer not null default 0
);

create table if not exists public.listing_beds (
  id text primary key,
  listing_id text not null references public.listings (id) on delete cascade,
  bed_type text not null check (bed_type in ('double', 'single', 'sofa')),
  quantity integer not null check (quantity > 0),
  sector_id text references public.listing_sectors (id) on delete set null
);

create table if not exists public.listing_photos (
  id text primary key,
  listing_id text not null references public.listings (id) on delete cascade,
  path text not null,
  sort integer not null default 0,
  kind text not null check (kind in ('hero', 'banner', 'sector')),
  hero_rank integer check (hero_rank between 1 and 5),
  sector_id text references public.listing_sectors (id) on delete cascade,
  promo_text text
);

create table if not exists public.stay_unavailable_dates (
  listing_id text not null references public.listings (id) on delete cascade,
  date date not null,
  primary key (listing_id, date)
);

create table if not exists public.coupons (
  id text primary key,
  provider_id text not null references public.providers (id) on delete cascade,
  listing_id text not null references public.listings (id) on delete cascade,
  title text not null,
  conditions text not null,
  expires_at date not null,
  stock integer not null check (stock >= 0)
);

create table if not exists public.coupon_claims (
  id text primary key,
  coupon_id text not null references public.coupons (id) on delete cascade,
  email text not null,
  code text not null unique,
  redeemed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (coupon_id, email)
);

create table if not exists public.inquiries (
  id text primary key,
  provider_id text not null references public.providers (id) on delete cascade,
  listing_id text not null references public.listings (id) on delete cascade,
  name text not null,
  email text not null,
  message text not null,
  check_in date,
  check_out date,
  party_size integer,
  coupon_claim_id text references public.coupon_claims (id),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'declined')),
  created_at timestamptz not null default now()
);

create index if not exists providers_profile_id_idx on public.providers (profile_id);
create index if not exists listings_provider_id_idx on public.listings (provider_id);
create index if not exists listing_photos_listing_id_idx on public.listing_photos (listing_id);
create index if not exists listing_sectors_listing_id_idx on public.listing_sectors (listing_id);
create index if not exists listing_beds_listing_id_idx on public.listing_beds (listing_id);
create index if not exists coupons_listing_id_idx on public.coupons (listing_id);
create index if not exists coupon_claims_coupon_id_idx on public.coupon_claims (coupon_id);
create index if not exists inquiries_provider_id_idx on public.inquiries (provider_id);
create index if not exists inquiries_listing_id_idx on public.inquiries (listing_id);

insert into storage.buckets (id, name, public)
values ('listing-media', 'listing-media', true)
on conflict (id) do update set public = true;
