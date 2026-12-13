-- UXIT SENSI Stage 1: private customer licence records

create table if not exists public.customer_licences (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_email text not null,
  customer_contact text,
  site_slug text unique,
  licence_key text not null unique,
  status text not null default 'active'
    check (status in ('active', 'suspended', 'revoked')),
  expires_at timestamptz,
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists customer_licences_status_created_idx
  on public.customer_licences (status, created_at desc);

create index if not exists customer_licences_email_idx
  on public.customer_licences (customer_email);

alter table public.customer_licences enable row level security;

revoke all on table public.customer_licences from anon, authenticated;
grant select, insert, update, delete
  on table public.customer_licences to service_role;
