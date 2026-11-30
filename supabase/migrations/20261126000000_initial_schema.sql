-- ==============================================================================
-- MONSAKUN — Initial Database Schema Migration
-- Matches database-schema.md v2.0 (5 Fixed Levels, 3 Slots, 5-7 Cards)
-- ==============================================================================

-- 1. Extensions
create extension if not exists "pgcrypto";
create extension if not exists "citext";

-- 2. Enumerated Types
create type public.classroom_status as enum ('active', 'archived');
create type public.level_status as enum ('draft', 'published', 'archived');
create type public.level_progress_status as enum ('unlocked', 'completed');

-- 3. Teachers Profile Table (1:1 with auth.users)
create table public.teachers (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Classrooms Table
create table public.classrooms (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.teachers(id) on delete restrict,
  name text not null check (char_length(name) between 1 and 80),
  description text default '',
  code citext not null unique,
  status public.classroom_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Students Table (Single active classroom per student)
create table public.students (
  id uuid primary key default gen_random_uuid(),
  classroom_id uuid not null references public.classrooms(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  session_token text unique not null,
  created_at timestamptz not null default now(),
  last_active_at timestamptz not null default now()
);

create unique index idx_students_classroom_name on public.students (classroom_id, lower(name));

-- 6. Level Templates Table (Hardcoded/seeded 5 fixed levels)
create table public.level_templates (
  level_number smallint primary key check (level_number between 1 and 5),
  title text not null,
  description text not null
);

-- 7. Levels Table (Sequential 1-5 per classroom)
create table public.levels (
  id uuid primary key default gen_random_uuid(),
  classroom_id uuid not null references public.classrooms(id) on delete cascade,
  level_number smallint not null references public.level_templates(level_number),
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '',
  position integer not null check (position between 1 and 5),
  status public.level_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_levels_classroom_level_number unique (classroom_id, level_number),
  constraint uq_levels_classroom_position unique (classroom_id, position) deferrable initially deferred
);

-- 8. Questions Table (Default seed questions + Teacher custom questions)
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references public.teachers(id) on delete cascade,
  is_default boolean not null default false,
  level_number smallint not null references public.level_templates(level_number),
  operation_expression text not null,
  instruction text not null,
  required_slots smallint not null default 3 check (required_slots = 3),
  hint text check (hint is null or char_length(hint) between 1 and 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_question_ownership check (
    (is_default = true and teacher_id is null) or
    (is_default = false and teacher_id is not null)
  )
);

-- 9. Question Sentence Cards Table (5-7 cards per question)
create table public.question_cards (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  code text not null check (code ~ '^[A-Z]{1,2}$'),
  content text not null check (char_length(content) between 1 and 200),
  position smallint not null check (position between 1 and 7),
  constraint uq_question_cards_code unique (question_id, code),
  constraint uq_question_cards_position unique (question_id, position) deferrable initially deferred
);

-- 10. Question Accepted Answer Sequences Table
create table public.question_answer_sequences (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  signature text not null,
  position smallint not null default 1,
  constraint uq_question_sequences_signature unique (question_id, signature)
);

-- 11. Sequence Cards Placement Table
create table public.question_answer_sequence_cards (
  sequence_id uuid not null references public.question_answer_sequences(id) on delete cascade,
  slot_position smallint not null check (slot_position between 1 and 3),
  card_id uuid not null references public.question_cards(id) on delete cascade,
  primary key (sequence_id, slot_position),
  constraint uq_sequence_card unique (sequence_id, card_id)
);

-- 12. Level Questions Placement Table (3-10 questions per level)
create table public.level_questions (
  id uuid primary key default gen_random_uuid(),
  level_id uuid not null references public.levels(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete restrict,
  position integer not null check (position between 1 and 10),
  created_at timestamptz not null default now(),
  constraint uq_level_questions_position unique (level_id, position) deferrable initially deferred,
  constraint uq_level_questions_question unique (level_id, question_id)
);

-- 13. Attempts Log Table (Append-only)
create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  level_question_id uuid not null references public.level_questions(id) on delete cascade,
  attempt_number integer not null check (attempt_number >= 1),
  submitted_card_ids uuid[] not null,
  submitted_codes text[] not null,
  is_correct boolean not null,
  score_awarded smallint not null default 0 check (score_awarded between 0 and 100),
  submitted_at timestamptz not null default now(),
  constraint uq_student_question_attempt unique (student_id, level_question_id, attempt_number)
);

-- 14. Question Progress Table (Best Score & Completion)
create table public.question_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  level_question_id uuid not null references public.level_questions(id) on delete cascade,
  best_score smallint not null default 0 check (best_score between 0 and 100),
  total_attempts integer not null default 0,
  is_completed boolean not null default false,
  first_completed_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint uq_student_question_progress unique (student_id, level_question_id)
);

-- 15. Level Progress Table (Unlock & Completion)
create table public.level_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  level_id uuid not null references public.levels(id) on delete cascade,
  status public.level_progress_status not null default 'unlocked',
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint uq_student_level_progress unique (student_id, level_id)
);

-- 16. Classroom Leaderboard View
create or replace view public.classroom_leaderboard as
select
  s.classroom_id,
  s.id as student_id,
  s.name as student_name,
  coalesce(sum(qp.best_score), 0)::int as total_score,
  count(qp.id) filter (where qp.is_completed = true)::int as completed_questions,
  coalesce(sum(qp.total_attempts), 0)::int as total_attempts,
  max(qp.first_completed_at) as last_completed_at,
  rank() over (
    partition by s.classroom_id
    order by
      coalesce(sum(qp.best_score), 0) desc,
      count(qp.id) filter (where qp.is_completed = true) desc,
      coalesce(sum(qp.total_attempts), 0) asc,
      max(qp.first_completed_at) asc nulls last
  ) as rank
from public.students s
left join public.question_progress qp on qp.student_id = s.id
group by s.classroom_id, s.id, s.name;

-- 17. Database Indexes
create index idx_classrooms_teacher_status on public.classrooms (teacher_id, status);
create index idx_classrooms_code on public.classrooms (code);
create index idx_students_classroom on public.students (classroom_id);
create index idx_students_session on public.students (session_token);
create index idx_levels_classroom_position on public.levels (classroom_id, status, position);
create index idx_level_questions_level on public.level_questions (level_id, position);
create index idx_level_questions_question on public.level_questions (question_id);
create index idx_questions_default on public.questions (is_default, level_number);
create index idx_questions_teacher on public.questions (teacher_id, level_number);
create index idx_attempts_student_question on public.attempts (student_id, level_question_id, submitted_at desc);
create index idx_question_progress_student on public.question_progress (student_id, level_question_id);
create index idx_level_progress_student on public.level_progress (student_id, level_id);

-- 18. Triggers
create or replace function public.handle_new_teacher()
returns trigger language plpgsql security definer as $$
begin
  insert into public.teachers (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', 'Teacher'));
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_teacher();

-- 19. Row Level Security (RLS)
alter table public.teachers enable row level security;
alter table public.classrooms enable row level security;
alter table public.level_templates enable row level security;
alter table public.levels enable row level security;
alter table public.questions enable row level security;
alter table public.question_cards enable row level security;
alter table public.question_answer_sequences enable row level security;
alter table public.question_answer_sequence_cards enable row level security;
alter table public.level_questions enable row level security;
alter table public.students enable row level security;
alter table public.attempts enable row level security;
alter table public.question_progress enable row level security;
alter table public.level_progress enable row level security;

create policy "Teachers can read and update own profile"
  on public.teachers for all to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy "Teachers can manage own classrooms"
  on public.classrooms for all to authenticated
  using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());

create policy "Authenticated users can read level templates"
  on public.level_templates for select to authenticated
  using (true);

create policy "Teachers can manage levels of own classrooms"
  on public.levels for all to authenticated
  using (exists (
    select 1 from public.classrooms c
    where c.id = levels.classroom_id and c.teacher_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.classrooms c
    where c.id = levels.classroom_id and c.teacher_id = auth.uid()
  ));

create policy "Anyone can read default questions, teachers can manage own questions"
  on public.questions for select to authenticated
  using (is_default = true or teacher_id = auth.uid());

create policy "Teachers can insert/update/delete own custom questions"
  on public.questions for all to authenticated
  using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());

create policy "Teachers can view students in their classrooms"
  on public.students for select to authenticated
  using (exists (
    select 1 from public.classrooms c
    where c.id = students.classroom_id and c.teacher_id = auth.uid()
  ));

create policy "Teachers can view attempts in their classrooms"
  on public.attempts for select to authenticated
  using (exists (
    select 1 from public.students s
    join public.classrooms c on c.id = s.classroom_id
    where s.id = attempts.student_id and c.teacher_id = auth.uid()
  ));

-- 20. Seed Fixed Reference Master Data (5 Fixed Level Templates)
insert into public.level_templates (level_number, title, description) values
(1, 'Level 1 — Forward Thinking + Problem Numerical Relation', 'Rumus di layar searah langsung dengan alur cerita (Tipe Increase / Compare).'),
(2, 'Level 2 — Reverse Thinking + Problem Numerical Relation (Combine/Increase)', 'Posisi yang ditanyakan (?) berada di tengah persamaan penjumlahan.'),
(3, 'Level 3 — Reverse Thinking + Problem Numerical Relation (Decrease/Compare)', 'Posisi yang ditanyakan (?) berada di tengah persamaan pengurangan/perbandingan.'),
(4, 'Level 4 — Reverse Thinking + Calculation Numerical Relation (Combine/Increase)', 'Menampilkan rumus hitung akhir (pengurangan), tetapi cerita harus bertema penjumlahan/penggabungan.'),
(5, 'Level 5 — Reverse Thinking + Calculation Numerical Relation (Decrease/Compare)', 'Menampilkan rumus hitung akhir (penjumlahan), tetapi cerita harus bertema pengurangan/perbandingan.')
on conflict (level_number) do update set
  title = excluded.title,
  description = excluded.description;

-- 21. Schema & Table Grants for Supabase Roles
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated, service_role;

