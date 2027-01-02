-- ============================================================================
-- Class Payments Table Migration
-- Run this script once in your Supabase SQL Editor.
-- Allows Admins to track monthly class fees per student and displays them on /dashboard.
-- ============================================================================

create table if not exists public.class_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  month_key text not null check (month_key ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  month_label_si text not null,
  amount numeric not null default 0 check (amount >= 0),
  status text not null default 'unpaid' check (status in ('paid', 'unpaid', 'pending')),
  paid_date date,
  method text,
  receipt_no text,
  note_si text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, month_key)
);

create index if not exists idx_class_payments_user_month
  on public.class_payments (user_id, month_key);

alter table public.class_payments enable row level security;

grant select, insert, update, delete on public.class_payments to authenticated;

drop policy if exists "Students can read own payments" on public.class_payments;
create policy "Students can read own payments"
  on public.class_payments for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Admins can manage class payments" on public.class_payments;
create policy "Admins can manage class payments"
  on public.class_payments for all
  using (public.is_admin())
  with check (public.is_admin());
