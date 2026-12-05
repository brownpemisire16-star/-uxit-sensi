-- UXIT SENSI Stage 15: database-backed admin control centre
-- Run this entire file once in Supabase SQL Editor.

create table if not exists public.platform_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by uuid null references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_activity_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid null references auth.users(id) on delete set null,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.platform_settings enable row level security;
alter table public.admin_activity_log enable row level security;

revoke all on table public.platform_settings from anon, authenticated;
revoke all on table public.admin_activity_log from anon, authenticated;

grant select, insert, update, delete on table public.platform_settings to service_role;
grant select, insert, update, delete on table public.admin_activity_log to service_role;

create index if not exists admin_activity_log_created_at_idx
  on public.admin_activity_log (created_at desc);
