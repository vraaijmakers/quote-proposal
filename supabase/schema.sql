-- Run this in the Supabase SQL editor to set up your database

create extension if not exists "pgcrypto";

create table public.proposals (
  id                 uuid primary key default gen_random_uuid(),
  owner_id           uuid not null references auth.users(id) on delete cascade,
  title              text not null,
  client_company     text not null,
  description        text not null,
  pricing_rows       jsonb not null default '[]',
  -- e.g. [{"label":"Wildflower Honey (12 jars)","amount":9600}]
  -- amounts are in cents
  total_amount       integer not null,
  content            text not null default '',
  status             text not null default 'draft'
                     check (status in ('draft', 'sent', 'signed', 'paid')),
  client_name        text,
  client_email       text,
  signature_data_url text,
  stripe_session_id  text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger proposals_updated_at
  before update on public.proposals
  for each row execute function public.handle_updated_at();

alter table public.proposals enable row level security;

-- Owner has full access to their own rows
create policy "owner_all" on public.proposals
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- Anyone can read a proposal by ID (for public /p/[id] pages)
create policy "public_read" on public.proposals
  for select using (true);

-- Writes from /api/sign, /api/checkout, /api/webhooks/stripe use the
-- service role key on the server — they bypass RLS entirely.
