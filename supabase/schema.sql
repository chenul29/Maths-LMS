-- ============================================================================
-- සංකල්ප ගණිතය — O/L Mathematics LMS (Supabase Schema)
-- Run this script once in your Supabase SQL Editor.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Profiles table (linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  mobile_number text not null unique,
  ol_year text not null check (ol_year in ('2026', '2027', '2028')),
  role text not null default 'student' check (role in ('student', 'admin')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 1b. Dedicated Students table (separate table for student accounts)
create table if not exists public.students (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  mobile_number text not null unique,
  ol_year text not null check (ol_year in ('2026', '2027', '2028')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Units (ඒකක) table
create table if not exists public.units (
  id uuid primary key default gen_random_uuid(),
  grade text not null check (grade in ('9', '10', '11')),
  title_si text not null,
  description_si text,
  sort_order integer not null default 1,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Lessons (වීඩියෝ පාඩම්) table
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid references public.units (id) on delete set null,
  title_si text not null,
  description_si text,
  youtube_url text not null,
  pdf_url text,
  duration_label text,
  is_quick_learn boolean not null default false,
  is_published boolean not null default true,
  sort_order integer not null default 1,
  created_at timestamptz not null default now()
);

-- 4. Student Lesson Progress (optional completion tracking)
create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

-- Helper: check if current user is an admin
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and is_active = true
  );
$$;

-- Trigger: auto-create profile + student record on signup using auth user metadata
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

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.units enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_progress enable row level security;

-- Grant base privileges (RLS policies below still enforce access control)
grant usage on schema public to anon, authenticated;
grant select on public.lessons to anon;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.students to authenticated;
grant select, insert, update, delete on public.units to authenticated;
grant select, insert, update, delete on public.lessons to authenticated;
grant select, insert, update, delete on public.lesson_progress to authenticated;

-- Students policies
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

-- Profiles policies
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check ((auth.uid() = id and role = 'student') or public.is_admin());

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (
    (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()))
    or public.is_admin()
  );

-- Units policies
drop policy if exists "Authenticated can read published units" on public.units;
create policy "Authenticated can read published units"
  on public.units for select
  using ((is_published = true and auth.role() = 'authenticated') or public.is_admin());

drop policy if exists "Admins can manage units" on public.units;
create policy "Admins can manage units"
  on public.units for all
  using (public.is_admin())
  with check (public.is_admin());

-- Lessons policies
drop policy if exists "Public can read quick learn lessons" on public.lessons;
create policy "Public can read quick learn lessons"
  on public.lessons for select
  using (
    (is_published = true and is_quick_learn = true)
    or (is_published = true and auth.role() = 'authenticated')
    or public.is_admin()
  );

drop policy if exists "Admins can manage lessons" on public.lessons;
create policy "Admins can manage lessons"
  on public.lessons for all
  using (public.is_admin())
  with check (public.is_admin());

-- Lesson progress policies
drop policy if exists "Students manage own progress" on public.lesson_progress;
create policy "Students manage own progress"
  on public.lesson_progress for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- Optional: initial seed units
insert into public.units (grade, title_si, description_si, sort_order, is_published)
values
  ('11', '1. ප්‍රස්ථාර සහ වර්ගජ ශ්‍රිත', 'වර්ගජ ප්‍රස්ථාර ඇඳීම සහ විභාග ගැටලු.', 1, true),
  ('11', '2. ත්‍රිකෝණමිතිය', 'sin, cos, tan අනුපාත සහ උස හා දුර.', 2, true),
  ('10', '1. වීජීය ප්‍රකාශන හා සාධක', 'සාධක වෙන් කිරීම හා සරල කිරීම.', 1, true),
  ('9', '1. සංඛ්‍යා රටා හා සුළු කිරීම', '9 ශ්‍රේණියේ මූලික සංඛ්‍යා රටා.', 1, true)
on conflict do nothing;

-- ============================================================================
-- 5. Papers & Past Papers (බාගත කළ හැකි ප්‍රශ්න පත්‍ර)
-- ============================================================================
create table if not exists public.papers (
  id uuid primary key default gen_random_uuid(),
  title_si text not null,
  description_si text,
  category text not null default 'past_paper'
    check (category in ('past_paper', 'model_paper', 'term_paper', 'tutorial')),
  grade text not null default '11'
    check (grade in ('9', '10', '11', 'all')),
  year text,
  file_url text not null,
  answer_url text,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- 6. Live MCQ Papers (සජීවී MCQ ප්‍රශ්න පත්‍ර)
create table if not exists public.live_papers (
  id uuid primary key default gen_random_uuid(),
  title_si text not null,
  description_si text,
  grade text not null default '11'
    check (grade in ('9', '10', '11', 'all')),
  time_limit_minutes integer not null default 20,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- 7. MCQ Questions (සජීවී පත්‍ර සඳහා ප්‍රශ්න)
create table if not exists public.mcq_questions (
  id uuid primary key default gen_random_uuid(),
  live_paper_id uuid not null references public.live_papers (id) on delete cascade,
  question_text text not null,
  options jsonb not null,
  correct_option integer not null check (correct_option between 0 and 3),
  explanation_si text,
  sort_order integer not null default 1,
  created_at timestamptz not null default now()
);

alter table public.papers enable row level security;
alter table public.live_papers enable row level security;
alter table public.mcq_questions enable row level security;

grant select on public.papers to anon, authenticated;
grant select on public.live_papers to anon, authenticated;
grant select on public.mcq_questions to anon, authenticated;
grant insert, update, delete on public.papers to authenticated;
grant insert, update, delete on public.live_papers to authenticated;
grant insert, update, delete on public.mcq_questions to authenticated;

drop policy if exists "Public can read published papers" on public.papers;
create policy "Public can read published papers"
  on public.papers for select
  using (is_published = true or public.is_admin());

drop policy if exists "Admins can manage papers" on public.papers;
create policy "Admins can manage papers"
  on public.papers for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Public can read published live papers" on public.live_papers;
create policy "Public can read published live papers"
  on public.live_papers for select
  using (is_published = true or public.is_admin());

drop policy if exists "Admins can manage live papers" on public.live_papers;
create policy "Admins can manage live papers"
  on public.live_papers for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Public can read questions of published live papers" on public.mcq_questions;
create policy "Public can read questions of published live papers"
  on public.mcq_questions for select
  using (
    exists (
      select 1 from public.live_papers lp
      where lp.id = mcq_questions.live_paper_id
        and (lp.is_published = true or public.is_admin())
    )
  );

drop policy if exists "Admins can manage mcq questions" on public.mcq_questions;
create policy "Admins can manage mcq questions"
  on public.mcq_questions for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- Admin Account සෑදීම:
-- 1. පළමුව /register හරහා ඔබේ ගිණුම සාදන්න (හෝ Supabase Auth වෙතින් Email/Password user සාදන්න).
-- 2. ඉන්පසු පහත SQL විධානය ඔබේ mobile_number සමඟ ධාවනය කරන්න:
--
--    update public.profiles
--    set role = 'admin'
--    where mobile_number = '0771234567';
-- ============================================================================
