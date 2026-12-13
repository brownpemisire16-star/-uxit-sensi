create table if not exists public.customer_access_sessions (
  id uuid primary key default gen_random_uuid(),
  licence_id uuid not null unique
    references public.customer_licences(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists customer_access_sessions_expiry_idx
  on public.customer_access_sessions (expires_at);

alter table public.customer_access_sessions enable row level security;

revoke all on table public.customer_access_sessions from anon, authenticated;
grant select, insert, update, delete
  on table public.customer_access_sessions to service_role;
