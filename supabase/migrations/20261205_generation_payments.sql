-- UXIT SENSI: one payment per sensitivity generation

create table if not exists public.generation_payments (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  device_name text not null,
  configuration jsonb not null,
  amount_ngn integer not null check (amount_ngn > 0),
  status text not null default 'awaiting_proof'
    check (status in ('awaiting_proof', 'pending', 'approved', 'rejected')),
  receipt_path text,
  receipt_mime_type text,
  result jsonb,
  review_note text,
  reviewed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  submitted_at timestamptz,
  reviewed_at timestamptz
);

create index if not exists generation_payments_status_created_idx
  on public.generation_payments (status, created_at desc);

alter table public.generation_payments enable row level security;

revoke all on table public.generation_payments from anon, authenticated;
grant select, insert, update, delete on table public.generation_payments to service_role;

-- Private receipt storage. Only server-side service-role access is permitted.
insert into storage.buckets (
  id, name, public, file_size_limit, allowed_mime_types
)
values (
  'payment-proofs',
  'payment-proofs',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- Atomically review a request only while it is still pending.
create or replace function public.review_generation_payment(
  p_payment_id uuid,
  p_status text,
  p_reviewed_by uuid,
  p_review_note text,
  p_result jsonb
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  affected integer;
begin
  if p_status not in ('approved', 'rejected') then
    raise exception 'Invalid review status';
  end if;

  if p_status = 'approved' and p_result is null then
    raise exception 'An approved payment must have a generation result';
  end if;

  update public.generation_payments
  set status = p_status,
      result = case when p_status = 'approved' then p_result else null end,
      reviewed_by = p_reviewed_by,
      review_note = left(coalesce(p_review_note, ''), 500),
      reviewed_at = now()
  where id = p_payment_id
    and status = 'pending';

  get diagnostics affected = row_count;
  return affected = 1;
end;
$$;

revoke all on function public.review_generation_payment(uuid, text, uuid, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.review_generation_payment(uuid, text, uuid, text, jsonb)
  to service_role;
