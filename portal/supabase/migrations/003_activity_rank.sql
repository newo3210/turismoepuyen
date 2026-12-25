-- Activity ranking fields and public contact clicks.
-- Local demo stores the same facts in the JSON snapshot.

alter table public.profiles
  add column if not exists last_connected_at timestamptz;

alter table public.listings
  add column if not exists content_updated_at timestamptz;

create table if not exists public.contact_clicks (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers(id),
  channel text not null check (channel in ('whatsapp', 'phone', 'email')),
  visitor_key text not null,
  created_at timestamptz not null default now()
);

create index if not exists contact_clicks_provider_created_idx
  on public.contact_clicks (provider_id, created_at desc);
