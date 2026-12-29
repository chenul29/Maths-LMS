-- ============================================================================
-- Class Test Marks Table Migration
-- Run this script once in your Supabase SQL Editor.
-- Allows Admins to add marks for students and displays them on /dashboard.
-- ============================================================================

create table if not exists public.class_test_marks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  test_name_si text not null,
  topic_si text not null,
  test_date date not null default current_date,
  marks numeric not null,
  max_marks numeric not null default 100 check (max_marks > 0),
  class_average numeric,
  remark_si text,
  created_at timestamptz not null default now()
);

create index if not exists idx_class_test_marks_user_id
  on public.class_test_marks (user_id, test_date);

alter table public.class_test_marks enable row level security;

grant select, insert, update, delete on public.class_test_marks to authenticated;

drop policy if exists "Students can read own marks" on public.class_test_marks;
create policy "Students can read own marks"
  on public.class_test_marks for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Admins can manage class test marks" on public.class_test_marks;
create policy "Admins can manage class test marks"
  on public.class_test_marks for all
  using (public.is_admin())
  with check (public.is_admin());
