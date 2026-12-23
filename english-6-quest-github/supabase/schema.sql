-- English 6 Quest: Supabase initial schema
-- Run in Supabase SQL Editor. Create a teacher in Authentication first,
-- then promote that user's profile to role='teacher' using the UPDATE below.
-- Never put the service_role key in HTML.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null default '',
 role text not null default 'student' check (role in ('teacher','student')),
 created_at timestamptz not null default now()
);
create table if not exists public.student_progress (
 user_id uuid primary key references public.profiles(id) on delete cascade,
 progress jsonb not null default '{}'::jsonb,
 updated_at timestamptz not null default now()
);
create table if not exists public.question_sets (
 id uuid primary key default gen_random_uuid(),
 title text not null, category text not null default 'Tổng hợp',
 description text not null default '', practice_enabled boolean not null default true,
 exam_enabled boolean not null default false, published boolean not null default false,
 created_by uuid references public.profiles(id), created_at timestamptz not null default now()
);
create table if not exists public.questions (
 id uuid primary key default gen_random_uuid(),
 set_id uuid not null references public.question_sets(id) on delete cascade,
 part integer, unit integer, subtype text, difficulty text,
 question_type text not null check (question_type in ('mcq','text')),
 question_text text not null, options jsonb not null default '[]'::jsonb,
 answer jsonb not null, created_at timestamptz not null default now()
);
create table if not exists public.exam_rooms (
 id uuid primary key default gen_random_uuid(), code text not null unique,
 title text not null, set_id uuid not null references public.question_sets(id),
 duration_minutes integer not null default 60, question_count integer,
 status text not null default 'open' check (status in ('draft','open','closed')),
 created_by uuid references public.profiles(id), created_at timestamptz not null default now()
);
create table if not exists public.exam_attempts (
 id uuid primary key default gen_random_uuid(),
 room_id uuid references public.exam_rooms(id) on delete set null,
 student_id uuid not null references public.profiles(id) on delete cascade,
 answers jsonb not null default '{}'::jsonb, score numeric(5,2),
 submitted_at timestamptz, created_at timestamptz not null default now()
);
create index if not exists idx_questions_set_id on public.questions(set_id);
create index if not exists idx_exam_rooms_code on public.exam_rooms(code);
create index if not exists idx_exam_attempts_student on public.exam_attempts(student_id);

alter table public.profiles enable row level security;
alter table public.student_progress enable row level security;
alter table public.question_sets enable row level security;
alter table public.questions enable row level security;
alter table public.exam_rooms enable row level security;
alter table public.exam_attempts enable row level security;

create or replace function public.is_teacher()
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.profiles where id=auth.uid() and role='teacher'); $$;

create policy "profiles self or teacher read" on public.profiles for select
using (id=auth.uid() or public.is_teacher());
create policy "teacher manages profiles" on public.profiles for all
using (public.is_teacher()) with check (public.is_teacher());

create policy "progress read own or teacher" on public.student_progress for select
using (user_id=auth.uid() or public.is_teacher());
create or replace function public.protect_student_reward_points()
returns trigger language plpgsql security definer set search_path=public
as $$
begin
  if not public.is_teacher() then
    if tg_op = 'INSERT' then
      new.progress := jsonb_set(coalesce(new.progress, '{}'::jsonb), '{rewardPoints}', '0'::jsonb, true);
    elsif coalesce(old.progress->>'rewardPoints','0') <> coalesce(new.progress->>'rewardPoints','0') then
      raise exception 'Reward points can only be changed by a teacher or trusted server action';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists protect_student_reward_points on public.student_progress;
create trigger protect_student_reward_points before insert or update on public.student_progress
for each row execute procedure public.protect_student_reward_points();

create policy "progress insert own" on public.student_progress for insert
with check (user_id=auth.uid());
create policy "progress update own or teacher" on public.student_progress for update
using (user_id=auth.uid() or public.is_teacher())
with check (user_id=auth.uid() or public.is_teacher());

create policy "published sets readable" on public.question_sets for select
using (published=true or public.is_teacher());
create policy "teacher manages sets" on public.question_sets for all
using (public.is_teacher()) with check (public.is_teacher());
create policy "published set questions readable" on public.questions for select
using (public.is_teacher() or exists(select 1 from public.question_sets s where s.id=set_id and s.published=true));
create policy "teacher manages questions" on public.questions for all
using (public.is_teacher()) with check (public.is_teacher());

create policy "open rooms readable" on public.exam_rooms for select
using (status='open' or public.is_teacher());
create policy "teacher manages rooms" on public.exam_rooms for all
using (public.is_teacher()) with check (public.is_teacher());

create policy "own attempts or teacher read" on public.exam_attempts for select
using (student_id=auth.uid() or public.is_teacher());
create policy "students insert unanswered attempts" on public.exam_attempts for insert
with check (student_id=auth.uid() and score is null and submitted_at is null);
create policy "teacher manages attempts" on public.exam_attempts for all
using (public.is_teacher()) with check (public.is_teacher());

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=public
as $$
begin
 insert into public.profiles(id,display_name,role)
 values(new.id,coalesce(new.raw_user_meta_data->>'display_name',''),'student')
 on conflict(id) do nothing;
 return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

-- After creating the teacher in Authentication, replace UUID below:
-- update public.profiles set role='teacher', display_name='Giáo viên'
-- where id='TEACHER_AUTH_USER_UUID';
