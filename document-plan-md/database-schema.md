# MONSAKUN — Database Schema Specification (Supabase PostgreSQL)

| | |
|---|---|
| **Document version** | 2.0 (Simplified for Web Programming Capstone Project) |
| **Database** | Supabase PostgreSQL 15+ |
| **Companion documents** | `PRD.md`, `design.md`, `user-flow.md` |
| **Core Architecture** | Classroom-based, Relational Integrity, Server-side Validation, Simple Student Identity |

> **Core Principles**
> 1. Data hierarchy: **`Classroom → Levels → Questions`**. There is no Module entity or table.
> 2. Two user roles only: **Teacher** and **Student**. No Admin role, tables, or workflows.
> 3. A teacher can own multiple classrooms. A student belongs to **exactly one active classroom** (`students.classroom_id`).
> 4. Default questions are provided via database seeds. Teachers can create custom questions.
> 5. A hint is **at most one optional text column** on `questions` (no separate hint table).
> 6. Correct answers are validated strictly **server-side (REST API)**; correct sequences are never sent to the student client.
> 7. The Supabase service-role key is **server-only** and never exposed to the client.

---

## Table of Contents

1. [Entity Relationship Diagram (ERD)](#1-entity-relationship-diagram-erd)
2. [Enumerated Types & Extensions](#2-enumerated-types--extensions)
3. [Table Definitions](#3-table-definitions)
4. [Relationships & Delete Constraints](#4-relationships--delete-constraints)
5. [Database Indexes](#5-database-indexes)
6. [Data Integrity & Invariants](#6-data-integrity--invariants)
7. [Authentication & Session Model](#7-authentication--session-model)
8. [Row Level Security (RLS)](#8-row-level-security-rls)
9. [Database Functions & Server Operations](#9-database-functions--server-operations)
10. [Seed Data Specification (Default Questions)](#10-seed-data-specification-default-questions)

---

## 1. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    level_templates ||--o{ levels : "defines (level_number)"
    level_templates ||--o{ questions : "categorizes (level_number)"
    teachers ||--o{ classrooms : "owns (teacher_id)"
    teachers ||--o{ questions : "creates (teacher_id)"
    classrooms ||--o{ students : "contains (classroom_id)"
    classrooms ||--o{ levels : "contains (classroom_id)"
    levels ||--o{ level_questions : "places (level_id)"
    questions ||--o{ level_questions : "used in (question_id)"
    questions ||--o{ question_cards : "has"
    questions ||--o{ question_answer_sequences : "accepts"
    question_answer_sequences ||--o{ question_answer_sequence_cards : "orders"
    question_cards ||--o{ question_answer_sequence_cards : "referenced by"
    students ||--o{ attempts : "makes"
    level_questions ||--o{ attempts : "played as"
    students ||--o{ question_progress : "has"
    level_questions ||--o{ question_progress : "tracks"
    students ||--o{ level_progress : "has"
    levels ||--o{ level_progress : "tracks"

    teachers {
        uuid id PK "= auth.users.id"
        text full_name
        timestamptz created_at
        timestamptz updated_at
    }

    classrooms {
        uuid id PK
        uuid teacher_id FK
        text name
        citext code UK
        classroom_status status
        timestamptz created_at
        timestamptz updated_at
    }

    students {
        uuid id PK
        uuid classroom_id FK
        text name
        text session_token UK
        timestamptz created_at
        timestamptz last_active_at
    }

    level_templates {
        smallint level_number PK "1 to 5 (hardcoded/seeded)"
        text title
        text description
    }

    levels {
        uuid id PK
        uuid classroom_id FK
        smallint level_number FK "1 to 5, sequential per classroom"
        text title
        text description
        int position "1 to 5"
        level_status status
        timestamptz created_at
        timestamptz updated_at
    }

    questions {
        uuid id PK
        uuid teacher_id FK "null if default question"
        boolean is_default
        smallint level_number FK "1 to 5"
        text operation_expression
        text instruction
        smallint required_slots "fixed 3"
        text hint "optional single hint"
        timestamptz created_at
        timestamptz updated_at
    }

    level_questions {
        uuid id PK
        uuid level_id FK
        uuid question_id FK
        int position
        timestamptz created_at
    }

    question_cards {
        uuid id PK
        uuid question_id FK
        text code "A, B, C..."
        text content
        smallint position
    }

    question_answer_sequences {
        uuid id PK
        uuid question_id FK
        text signature "e.g. C-E-B"
        smallint position
    }

    question_answer_sequence_cards {
        uuid sequence_id FK
        smallint slot_position
        uuid card_id FK
    }

    attempts {
        uuid id PK
        uuid student_id FK
        uuid level_question_id FK
        int attempt_number
        uuid[] submitted_card_ids
        text[] submitted_codes
        boolean is_correct
        smallint score_awarded
        timestamptz submitted_at
    }

    question_progress {
        uuid id PK
        uuid student_id FK
        uuid level_question_id FK
        smallint best_score
        int total_attempts
        boolean is_completed
        timestamptz first_completed_at
        timestamptz updated_at
    }

    level_progress {
        uuid id PK
        uuid student_id FK
        uuid level_id FK
        level_progress_status status "unlocked or completed"
        timestamptz completed_at
        timestamptz updated_at
    }
```

---

## 2. Enumerated Types & Extensions

```sql
-- Extensions
create extension if not exists "pgcrypto";
create extension if not exists "citext";

-- Classroom Status Enum
create type classroom_status as enum ('active', 'archived');

-- Level Status Enum
create type level_status as enum ('draft', 'published', 'archived');

-- Student Level Progress Status Enum
create type level_progress_status as enum ('unlocked', 'completed');
```

---

## 3. Table Definitions

### 3.1 `teachers` (Teacher Profile)
Profiles for teachers, mapped 1:1 to Supabase `auth.users`.
```sql
create table public.teachers (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

### 3.2 `classrooms` (Classrooms)
Classrooms owned by a single teacher.
```sql
create table public.classrooms (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.teachers(id) on delete restrict,
  name text not null check (char_length(name) between 1 and 80),
  description text default '',
  code citext not null unique,
  status classroom_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

### 3.3 `students` (Student Identities)
Student identity within a classroom. A student belongs to **exactly one active classroom** (`classroom_id`). No email, password, or PIN required.
```sql
create table public.students (
  id uuid primary key default gen_random_uuid(),
  classroom_id uuid not null references public.classrooms(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  session_token text unique not null,
  created_at timestamptz not null default now(),
  last_active_at timestamptz not null default now()
);

-- Enforce unique student name per classroom (case-insensitive)
create unique index idx_students_classroom_name on public.students (classroom_id, lower(name));
```

### 3.4 `level_templates` (Fixed Level Definitions 1–5)
Hardcoded/seeded reference table defining the 5 fixed MONSAKUN mathematical reasoning levels. Teachers select from these 5 levels sequentially when adding levels to a classroom.
```sql
create table public.level_templates (
  level_number smallint primary key check (level_number between 1 and 5),
  title text not null,
  description text not null
);
```

### 3.5 `levels` (Game Levels)
Game levels inside a classroom (maximum 5 levels, added sequentially from Level 1 to Level 5). `title` and `description` are populated directly from `level_templates`.
```sql
create table public.levels (
  id uuid primary key default gen_random_uuid(),
  classroom_id uuid not null references public.classrooms(id) on delete cascade,
  level_number smallint not null references public.level_templates(level_number),
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '',
  position integer not null check (position between 1 and 5),
  status level_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_levels_classroom_level_number unique (classroom_id, level_number),
  constraint uq_levels_classroom_position unique (classroom_id, position) deferrable initially deferred
);
```

### 3.6 `questions` (Default & Custom Questions)
Stores seed default questions (`teacher_id IS NULL` and `is_default = true`) and teacher custom questions. Each question belongs to a specific `level_number` (1–5) matching its reasoning type and always requires **3 answer slots** (`required_slots = 3`).
```sql
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references public.teachers(id) on delete cascade,
  is_default boolean not null default false,
  level_number smallint not null references public.level_templates(level_number),
  operation_expression text not null,       -- e.g. '15 + 12 = ?'
  instruction text not null,                -- e.g. 'Susun 3 kartu kalimat menjadi soal cerita yang sesuai dengan rumus.'
  required_slots smallint not null default 3 check (required_slots = 3),
  hint text check (hint is null or char_length(hint) between 1 and 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_question_ownership check (
    (is_default = true and teacher_id is null) or
    (is_default = false and teacher_id is not null)
  )
);
```

### 3.7 `question_cards` (Sentence Cards)
Sentence cards available for a question, including distractors. Each question must have **5 to 7 cards** (`position` 1–7).
```sql
create table public.question_cards (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  code text not null check (code ~ '^[A-Z]{1,2}$'), -- 'A', 'B', 'C', etc.
  content text not null check (char_length(content) between 1 and 200),
  position smallint not null check (position between 1 and 7),
  constraint uq_question_cards_code unique (question_id, code),
  constraint uq_question_cards_position unique (question_id, position) deferrable initially deferred
);
```

### 3.7 `question_answer_sequences` (Accepted Answer Sequences)
Stores one or more valid card sequences for a question (*multiple correct answers*).
```sql
create table public.question_answer_sequences (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  signature text not null,                  -- e.g. 'C-E-B' or 'C-A-B'
  position smallint not null default 1,
  constraint uq_question_sequences_signature unique (question_id, signature)
);
```

### 3.8 `question_answer_sequence_cards` (Sequence Card Placements)
Maps which card occupies which slot in a given accepted sequence.
```sql
create table public.question_answer_sequence_cards (
  sequence_id uuid not null references public.question_answer_sequences(id) on delete cascade,
  slot_position smallint not null check (slot_position >= 1),
  card_id uuid not null references public.question_cards(id) on delete cascade,
  primary key (sequence_id, slot_position),
  constraint uq_sequence_card unique (sequence_id, card_id)
);
```

### 3.9 `level_questions` (Question Placements in Levels)
Associates questions with levels and defines their sequence order within the level.
```sql
create table public.level_questions (
  id uuid primary key default gen_random_uuid(),
  level_id uuid not null references public.levels(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete restrict,
  position integer not null check (position >= 1),
  created_at timestamptz not null default now(),
  constraint uq_level_questions_position unique (level_id, position) deferrable initially deferred,
  constraint uq_level_questions_question unique (level_id, question_id)
);
```

### 3.10 `attempts` (Student Historical Attempts)
Append-only log of every answer submission made by a student.
```sql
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
```

### 3.11 `question_progress` (Question Progress & Best Scores)
Tracks best score and completion status per student per question placement.
```sql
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
```

### 3.12 `level_progress` (Level Progression & Unlocks)
Tracks whether a level is locked (*absence of row*), unlocked (*unlocked*), or completed (*completed*).
```sql
create table public.level_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  level_id uuid not null references public.levels(id) on delete cascade,
  status level_progress_status not null default 'unlocked',
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint uq_student_level_progress unique (student_id, level_id)
);
```

### 3.13 View `classroom_leaderboard`
Optimized view calculating per-classroom student rankings:
```sql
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
```

---

## 4. Relationships & Delete Constraints

| Parent → Child Relation | Cardinality | ON DELETE | Rationale |
|---|---|---|---|
| `teachers → classrooms` | 1 : N | RESTRICT | Protects classrooms from accidental cascade deletion if an auth account is altered. |
| `classrooms → students` | 1 : N | CASCADE | Deleting a classroom removes its enrolled students cleanly. |
| `classrooms → levels` | 1 : N | CASCADE | Levels are strictly scoped to their parent classroom. |
| `levels → level_questions` | 1 : N | CASCADE | Deleting a level cleans up its question placements. |
| `questions → level_questions` | 1 : N | RESTRICT | Questions currently placed in an active level cannot be hard deleted. |
| `questions → question_cards` | 1 : N | CASCADE | Cards are deleted if their parent question is deleted. |
| `questions → question_answer_sequences` | 1 : N | CASCADE | Sequences are deleted if their parent question is deleted. |
| `students → attempts` | 1 : N | CASCADE | Student attempts follow the student lifecycle. |
| `students → question_progress` | 1 : N | CASCADE | Progress records follow the student lifecycle. |
| `students → level_progress` | 1 : N | CASCADE | Level unlock records follow the student lifecycle. |

---

## 5. Database Indexes

Engineered for fast REST API query response times:

```sql
-- Classrooms
create index idx_classrooms_teacher_status on public.classrooms (teacher_id, status);
create index idx_classrooms_code on public.classrooms (code);

-- Students
create index idx_students_classroom on public.students (classroom_id);
create index idx_students_session on public.students (session_token);

-- Levels & Level Questions
create index idx_levels_classroom_position on public.levels (classroom_id, status, position);
create index idx_level_questions_level on public.level_questions (level_id, position);
create index idx_level_questions_question on public.level_questions (question_id);

-- Questions
create index idx_questions_default on public.questions (is_default, level_number);
create index idx_questions_teacher on public.questions (teacher_id, level_number);

-- Attempts & Progress
create index idx_attempts_student_question on public.attempts (student_id, level_question_id, submitted_at desc);
create index idx_question_progress_student on public.question_progress (student_id, level_question_id);
create index idx_level_progress_student on public.level_progress (student_id, level_id);
```

---

## 6. Data Integrity & Invariants

| ID | Invariant | Enforcement Mechanism |
|---|---|---|
| I-01 | No Module entity exists. | Schema design contains no module tables or columns. |
| I-02 | Classroom codes are unique & case-insensitive. | `code` column uses `citext` with a `UNIQUE` constraint. |
| I-03 | A student belongs to exactly one active classroom. | Direct foreign key `students.classroom_id` references `classrooms(id)`. |
| I-04 | Level ordering is strictly maintained per classroom (1–5 sequentially). | Unique constraints `(classroom_id, level_number)` and `(classroom_id, position)`, plus API enforcement that level $N$ can only be added if level $N-1$ already exists. |
| I-05 | Default questions are platform-owned (no individual teacher). | Check constraint `chk_question_ownership` ensures `is_default = true` iff `teacher_id IS NULL`. |
| I-06 | Sequence card references match the question's cards. | Foreign key constraint on `question_answer_sequence_cards.card_id`. |
| I-07 | Best scores never decrease on replay. | Score updates use `greatest(best_score, new_score)`. |
| I-08 | Students cannot directly manipulate scores or progress. | Tables `attempts`, `question_progress`, and `level_progress` are writable only by server Route Handlers using the service-role client. |
| I-09 | Questions within a level unlock sequentially. | Enforced in Route Handlers: question position $k$ is accessible only if $k=1$ or question $k-1$ in that level is completed (`is_completed = true`). |
| I-10 | Fixed 3 answer slots & 5–7 card options per question. | `questions.required_slots = 3` check constraint; API validates 5–7 cards per question and 3–10 questions per published level. |
| I-11 | Questions in a level match the level's reasoning type. | Enforced in API: `question.level_number = level.level_number`. |

---

## 7. Authentication & Session Model

1. **Teacher:**
   - Standard **Supabase Auth** (Email + Password).
   - Upon sign-up, the PostgreSQL trigger `handle_new_teacher` automatically inserts a row into `public.teachers`.
2. **Student:**
   - No Supabase Auth, no email, no password, and no PIN.
   - Endpoint `POST /api/student/join` verifies the classroom code, inserts a record into `public.students`, and generates a secure random 32-byte hex session token.
   - The session token is stored in an `httpOnly, Secure, SameSite=Lax` browser cookie.
   - Subsequent student requests validate the session token against `students.session_token` to authenticate the student's active classroom context.

```sql
-- Trigger for automatic teacher profile creation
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
```

---

## 8. Row Level Security (RLS)

RLS is enabled across all tables. Teachers possess CRUD privileges over their own classrooms and custom questions. Student submissions and score updates are mediated securely by server-side Route Handlers (`service_role`).

```sql
-- Enable RLS on all tables
alter table public.teachers enable row level security;
alter table public.classrooms enable row level security;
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

-- Policies: Teachers
create policy "Teachers can read and update own profile"
  on public.teachers for all to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Policies: Classrooms
create policy "Teachers can manage own classrooms"
  on public.classrooms for all to authenticated
  using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());

-- Policies: Levels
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

-- Policies: Questions
create policy "Anyone can read default questions, teachers can manage own questions"
  on public.questions for select to authenticated
  using (is_default = true or teacher_id = auth.uid());

create policy "Teachers can insert/update/delete own custom questions"
  on public.questions for all to authenticated
  using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());

-- Policies: Students & Attempts (Read-only for Classroom Teachers)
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
```

---

## 9. Database Functions & Server Operations

### 9.1 `submit_attempt` Transaction Logic (Route Handler)

When a student clicks *"Cek Jawaban"* (Submit Answer), `POST /api/student/play/:levelQuestionId/attempts` executes the following transactional flow:

1. **Verify Session & Question Unlock State:** Authenticate the student's session token and verify that: (a) the level is both `published` and `unlocked`, and (b) this question is unlocked (i.e. it is question position 1 in the level, or question position $k-1$ in this level has `question_progress.is_completed = true` for this student).
2. **Validate Input:** Ensure the number of submitted card IDs matches `questions.required_slots` with no duplicate cards.
3. **Match Answer:**
   - Construct the submitted card signature (e.g. `A-C-D`).
   - Check if the signature exists in `question_answer_sequences` for this question.
4. **Calculate Score:**
   - Determine current attempt count (`current_attempt = total_attempts + 1`).
   - If correct: 1st attempt = 100, 2nd attempt = 80, 3rd attempt = 60, 4th+ attempt = 40.
   - If incorrect: 0 points.
5. **Record Attempt:**
   - `INSERT INTO public.attempts` with `is_correct` and `score_awarded`.
6. **Update Question Progress:**
   - `INSERT / UPDATE public.question_progress`:
     - Increment `total_attempts`.
     - If correct: set `is_completed = true`, `best_score = greatest(best_score, awarded_score)`, set `first_completed_at`.
7. **Check Question & Next Level Unlock:**
   - If correct, completing question $k$ (`is_completed = true`) automatically unlocks question $k+1$ in this level.
   - Check if all questions in the active level are now completed.
   - If level is complete:
     - Set `level_progress.status = 'completed'` for the current level.
     - Look up the next level (`position = current_position + 1`) in this classroom.
     - If next level exists: `INSERT INTO public.level_progress (student_id, level_id, status) VALUES (..., next_level_id, 'unlocked') ON CONFLICT DO NOTHING`.
8. **Return Response:**
   - Return JSON: `{ is_correct, score_awarded, best_score, level_completed, next_level_unlocked }`.
   - **Correct answer sequences are never returned in the response.**

---

## 10. Seed Data Specification (`level_templates` & Default Questions)

Sample seed script providing the 5 fixed level templates and default questions directly in Supabase.

### 10.1 Seed `level_templates` (Levels 1–5)
```sql
insert into public.level_templates (level_number, title, description) values
(1, 'Level 1 — Forward Thinking + Problem Numerical Relation', 'Rumus di layar searah langsung dengan alur cerita (Tipe Increase / Compare).'),
(2, 'Level 2 — Reverse Thinking + Problem Numerical Relation (Combine/Increase)', 'Posisi yang ditanyakan (?) berada di tengah persamaan penjumlahan.'),
(3, 'Level 3 — Reverse Thinking + Problem Numerical Relation (Decrease/Compare)', 'Posisi yang ditanyakan (?) berada di tengah persamaan pengurangan/perbandingan.'),
(4, 'Level 4 — Reverse Thinking + Calculation Numerical Relation (Combine/Increase)', 'Menampilkan rumus hitung akhir (pengurangan), tetapi cerita harus bertema penjumlahan/penggabungan.'),
(5, 'Level 5 — Reverse Thinking + Calculation Numerical Relation (Decrease/Compare)', 'Menampilkan rumus hitung akhir (penjumlahan), tetapi cerita harus bertema pengurangan/perbandingan.');
```

### 10.2 Example Seed Question (Level 1 — Increase)
```sql
-- 1. Insert Question (required_slots is always 3)
insert into public.questions (
  id, is_default, level_number, operation_expression, instruction, required_slots, hint
) values (
  '11111111-1111-1111-1111-111111111101',
  true,
  1,
  '15 + 12 = ?',
  'Susun 3 kartu kalimat agar membentuk soal cerita yang sesuai dengan rumus 15 + 12 = ?.',
  3,
  'Perhatikan kalimat yang menunjukkan jumlah awal, penambahan, dan pertanyaan jumlah akhir.'
);

-- 2. Insert 5 Cards (3 correct + 2 distractors; valid range is 5–7 cards)
insert into public.question_cards (question_id, code, content, position) values
('11111111-1111-1111-1111-111111111101', 'A', 'Budi memiliki 15 buku tulis.', 1),
('11111111-1111-1111-1111-111111111101', 'B', 'Ibu membelikan Budi 12 buku tulis lagi.', 2),
('11111111-1111-1111-1111-111111111101', 'C', 'Berapa jumlah buku tulis Budi sekarang?', 3),
('11111111-1111-1111-1111-111111111101', 'D', 'Budi memberikan 12 buku tulis kepada adik.', 4),
('11111111-1111-1111-1111-111111111101', 'E', 'Berapa selisih buku tulis Budi?', 5);

-- 3. Insert Correct Sequence (A -> B -> C)
insert into public.question_answer_sequences (id, question_id, signature, position) values
('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111101', 'A-B-C', 1);

insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id)
select '22222222-2222-2222-2222-222222222201', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-111111111101' and code = 'A';
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id)
select '22222222-2222-2222-2222-222222222201', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-111111111101' and code = 'B';
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id)
select '22222222-2222-2222-2222-222222222201', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-111111111101' and code = 'C';
```
