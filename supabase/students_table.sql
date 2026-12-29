-- ============================================================================
-- Separate Students Table Migration
-- Run this script once in your Supabase SQL Editor.
-- Automatically saves every newly registered student into public.students.
-- ============================================================================

create table if not exists public.students (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  mobile_number text not null unique,
  ol_year text not null check (ol_year in ('2026', '2027', '2028')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.students enable row level security;

grant select, insert, update on public.students to authenticated;
grant delete on public.students to authenticated;

drop policy if exists "Students can view own record" on public.students;
create policy "Students can view own record"
  on public.students for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Students can insert own record" on public.students;
create policy "Students can insert own record"
  on public.students for insert
  with check (auth.uid() = id or public.is_admin());

drop policy if exists "Students can update own record" on public.students;
create policy "Students can update own record"
  on public.students for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

drop policy if exists "Admins can delete students" on public.students;
create policy "Admins can delete students"
  on public.students for delete
  using (public.is_admin());

-- Auto-save every new registered user into BOTH public.profiles and public.students
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_full_name text := coalesce(new.raw_user_meta_data ->> 'full_name', 'ශිෂ්‍යයා');
  v_mobile text := coalesce(new.raw_user_meta_data ->> 'mobile_number', new.email);
  v_ol_year text := case
    when (new.raw_user_meta_data ->> 'ol_year') in ('2026', '2027', '2028')
      then new.raw_user_meta_data ->> 'ol_year'
    else '2026'
  end;
begin
  insert into public.profiles (id, full_name, mobile_number, ol_year, role)
  values (new.id, v_full_name, v_mobile, v_ol_year, 'student')
  on conflict (id) do nothing;

  insert into public.students (id, full_name, mobile_number, ol_year)
  values (new.id, v_full_name, v_mobile, v_ol_year)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Ensure authenticated users can insert their own student profile row (blocks role escalation)
drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check ((auth.uid() = id and role = 'student') or public.is_admin());

-- Backfill existing auth.users missing from public.profiles
insert into public.profiles (id, full_name, mobile_number, ol_year, role)
select
  u.id,
  coalesce(u.raw_user_meta_data ->> 'full_name', 'ශිෂ්‍යයා'),
  coalesce(u.raw_user_meta_data ->> 'mobile_number', u.email),
  case
    when (u.raw_user_meta_data ->> 'ol_year') in ('2026', '2027', '2028')
      then u.raw_user_meta_data ->> 'ol_year'
    else '2026'
  end,
  'student'
from auth.users u
on conflict (id) do nothing;

-- Backfill existing students from public.profiles
insert into public.students (id, full_name, mobile_number, ol_year, is_active, created_at)
select id, full_name, mobile_number, ol_year, is_active, created_at
from public.profiles
where role = 'student'
on conflict (id) do nothing;
