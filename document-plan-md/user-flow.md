# MONSAKUN — User Flows Specification

| | |
|---|---|
| **Document version** | 2.0 (Simplified for Web Programming Capstone Project) |
| **Status** | Primary Flow Guide for Implementation |
| **Companion documents** | `PRD.md`, `design.md`, `database-schema.md` |
| **Diagram Notation** | Mermaid `flowchart`, `sequenceDiagram`, `stateDiagram-v2` |

> **Reading Guide**
> - Each primary flow is identified by an ID (`UF-xx`).
> - Edge cases and exception paths are referenced as alternative flows (`AF-xx`) in [§4 Alternative Flows](#4-alternative-flows).
> - Route URLs and page components align directly with `design.md`.
> - Database operations and validation rules match `database-schema.md`.

---

## Index of Flows

- [1. Public Flows](#1-public-flows)
  - [UF-01 Landing & Entry](#uf-01--landing--entry)
  - [UF-02 Teacher Registration](#uf-02--teacher-registration)
  - [UF-03 Teacher Login](#uf-03--teacher-login)
  - [UF-04 Student Join Classroom](#uf-04--student-join-classroom)
- [2. Teacher Flows](#2-teacher-flows)
  - [UF-10 Teacher Dashboard Overview](#uf-10--teacher-dashboard-overview)
  - [UF-11 Classroom Creation & Code Sharing](#uf-11--classroom-creation--code-sharing)
  - [UF-12 Student Management](#uf-12--student-management)
  - [UF-13 Level Creation & Reordering](#uf-13--level-creation--reordering)
  - [UF-14 Selecting Default Questions & Adding Custom Questions](#uf-14--selecting-default-questions--adding-custom-questions)
  - [UF-15 Custom Question Editor](#uf-15--custom-question-editor)
  - [UF-16 Question Preview](#uf-16--question-preview)
  - [UF-17 Level Publishing](#uf-17--level-publishing)
  - [UF-18 Monitoring Student Progress](#uf-18--monitoring-student-progress)
  - [UF-19 Viewing Classroom Leaderboard](#uf-19--viewing-classroom-leaderboard)
- [3. Student Flows](#3-student-flows)
  - [UF-20 Student Dashboard Navigation](#uf-20--student-dashboard-navigation)
  - [UF-21 Level Selection & Sequential Progression](#uf-21--level-selection--sequential-progression)
  - [UF-22 MONSAKUN Gameplay & Card Arrangement](#uf-22--monsakun-gameplay--card-arrangement)
  - [UF-23 Incorrect Answer, Hint, and Retry](#uf-23--incorrect-answer-hint-and-retry)
  - [UF-24 Correct Answer, Scoring, and Level Unlock](#uf-24--correct-answer-scoring-and-level-unlock)
  - [UF-25 Viewing Personal Progress & Classroom Leaderboard](#uf-25--viewing-personal-progress--classroom-leaderboard)
  - [UF-26 Leaving Classroom](#uf-26--leaving-classroom)
- [4. Alternative Flows](#4-alternative-flows)
- [5. Key Sequence Diagrams](#5-key-sequence-diagrams)

---

# 1. Public Flows

## UF-01 — Landing & Entry

Visitors open the main MONSAKUN landing page (`/`) and choose their entry path based on role:

```mermaid
flowchart TD
    A["Visitor opens Landing Page /"] --> B{"Who is the visitor?"}
    B -->|"Student (Wants to play)"| C["Click 'Join Classroom'"]
    B -->|"Teacher (Existing account)"| D["Click 'Teacher Login'"]
    B -->|"New Teacher"| E["Click 'Register as Teacher'"]
    C --> UF04["UF-04 Student Join /join"]
    D --> UF03["UF-03 Teacher Login /login"]
    E --> UF02["UF-02 Teacher Registration /register"]
```

## UF-02 — Teacher Registration

A new teacher creates an account using email and password via Supabase Auth:

```mermaid
flowchart TD
    A["Open /register"] --> B["Fill in Full Name, Email, and Password"]
    B --> C{"Client-side validation passes?"}
    C -->|"No"| B
    C -->|"Yes"| D["Submit to Supabase Auth sign-up"]
    D --> E{"Email already taken / Weak password?"}
    E -->|"Yes"| F["Show field error message"] --> B
    E -->|"No"| G["Database trigger creates teacher profile row in teachers table"]
    G --> H["Auto sign-in, redirect to /teacher/dashboard"]
```

## UF-03 — Teacher Login

An existing teacher logs in to access the classroom management dashboard:

```mermaid
flowchart TD
    A["Open /login"] --> B["Enter Email and Password"]
    B --> C{"Credentials valid?"}
    C -->|"No"| D["Show error 'Invalid email or password'"] --> B
    C -->|"Yes"| E["Supabase Auth issues session cookie"]
    E --> F["Redirect to /teacher/dashboard"]
```

## UF-04 — Student Join Classroom

Students join a classroom seamlessly without requiring email, password, or PIN:

```mermaid
flowchart TD
    A["Student opens /join"] --> B["Step 1: Enter 6-character Classroom Code"]
    B --> C{"Validate classroom code on backend"}
    C -->|"Code not found / archived"| D["Show error 'Classroom code not found' (AF-01)"] --> B
    C -->|"Valid & Active"| E["Display Classroom Info: Name & Teacher"]
    E --> F["Step 2: Enter Student Name"]
    F --> G{"Student name already exists in this classroom? (AF-04)"}
    G -->|"Yes"| H["Prompt student to add last name or initial"] --> F
    G -->|"No"| I["Server creates student record in students table"]
    I --> J["Server issues session token (stored in httpOnly cookie)"]
    J --> K["Automatically unlock the first published level"]
    K --> L["Redirect to /student/dashboard with welcome greeting"]
```

---

# 2. Teacher Flows

## UF-10 — Teacher Dashboard Overview

```mermaid
flowchart TD
    A["Teacher Logs In UF-03"] --> B["Teacher Dashboard /teacher/dashboard"]
    B --> C["View KPI Cards: Total Classrooms, Total Students, Total Questions"]
    B --> D["View Classrooms List & Classroom Codes"]
    B --> E{"Choose Action"}
    E -->|"Create New Classroom"| F["Open Create Classroom Modal UF-11"]
    E -->|"Select Classroom"| G["Open Classroom Detail /teacher/classrooms/[id]"]
    E -->|"Open Bank Soal"| H["Open Bank Soal /teacher/questions (aligned with prototype)"]
```

## UF-11 — Classroom Creation & Code Sharing

```mermaid
flowchart TD
    A["Dashboard / Classrooms List"] --> B["Click '+ Create Classroom'"]
    B --> C["Fill form: Classroom Name, Description"]
    C --> D["Submit form to backend"]
    D --> E["Server creates classroom & generates unique 6-character code"]
    E --> F["Open Classroom Detail /teacher/classrooms/[id]"]
    F --> G{"Classroom Code Actions"}
    G -->|"Copy Code"| H["Copy code to clipboard"]
    G -->|"Projector Mode"| I["Display large code full-screen for students"]
```

## UF-12 — Student Management

```mermaid
flowchart TD
    A["Classroom Detail -> 'Students' Tab"] --> B{"Any enrolled students?"}
    B -->|"None yet"| C["Display empty state with classroom code (AF-07)"]
    B -->|"Yes"| D["Display students table: Name, Joined Date, Completed Questions"]
    D --> E{"Teacher Action"}
    E -->|"Remove Student"| F["Open confirmation modal"]
    F --> G["Server removes student from classroom"]
    G --> D
```

## UF-13 — Sequential Level Selection (Levels 1–5)

```mermaid
flowchart TD
    A["Classroom Detail -> 'Levels' Tab"] --> B["Click '+ Add Next Level'"]
    B --> C{"Current level count < 5?"}
    C -->|"No (5 levels already added)"| D["Show 'All 5 levels already added'"]
    C -->|"Yes (Next is Level N)"| E["Select next sequential level (Level 1 -> 2 -> 3 -> 4 -> 5)"]
    E --> F["Title & reasoning description auto-filled from level_templates"]
    F --> G["Level created as 'draft' at position N"]
```

## UF-14 — Selecting Default Questions & Adding Custom Questions

Teachers add **3 to 10 questions** directly inside a Level's detail page from two available sources:

```mermaid
flowchart TD
    A["Level Detail -> 'Questions' Tab"] --> B{"Total questions < 10?"}
    B -->|"No (Max 10 reached)"| B1["Show 'Maximum 10 questions per level reached'"]
    B -->|"Yes"| C{"Select Question Source"}
    C -->|"Pick Default Questions"| D["Open Default Questions picker (filtered to this level_number 1-5)"]
    D --> D1["Select desired default question"]
    D1 --> D2["Server links question to level via level_questions"]
    C -->|"Create Custom Question"| E["Open Custom Question Editor within Level UF-15"]
    E --> E1["Save new question (bound to this level_number)"]
    E1 --> D2
    D2 --> F["Reorder questions (1-10) within the level via drag-and-drop"]
```

## UF-15 — Custom Question Editor (Within Level)

```mermaid
flowchart TD
    A["Question Editor: /teacher/classrooms/[id]/levels/[levelId]/questions/new"] --> B["Level Context Locked (Level 1-5) + Input Target Formula (e.g. 15 + 12 = ?)"]
    B --> C["Enter Question Instruction Text"]
    C --> D["Answer Slots Fixed at 3 (required_slots = 3)"]
    D --> E["Add 5 to 7 Sentence Cards (card text, auto codes A-G)"]
    E --> F["Define Accepted Answer Sequences of 3 cards (supports multiple valid sequences)"]
    F --> G["Enter Optional Single Hint Text (hint)"]
    G --> H["Sticky Live Preview on the right updates automatically"]
    H --> I{"Validate Question Payload"}
    I -->|"Cards < 5 or > 7 / sequence length != 3"| J["Show inline validation errors"] --> E
    I -->|"Valid"| K["Save Question & attach to Level"]
```

## UF-16 — Question Preview

```mermaid
flowchart TD
    A["Teacher clicks 'Preview Question'"] --> B["Student gameplay component renders in preview frame"]
    B --> C["Teacher arranges cards & clicks 'Cek Jawaban'"]
    C --> D{"Matches accepted answer sequence?"}
    D -->|"Yes"| E["Show correct feedback (no attempt recorded)"]
    D -->|"No"| F["Show incorrect feedback & hint button"]
    E --> G["Instructor side-panel displays accepted sequences & hint text"]
    F --> G
```

## UF-17 — Level Publishing

```mermaid
flowchart TD
    A["Level Detail"] --> B["Click 'Publish Level' button"]
    B --> C{"Level has 3 to 10 valid questions?"}
    C -->|"No (< 3 or > 10)"| D["Button disabled / show 'Add 3 to 10 questions before publishing'"]
    C -->|"Yes (3-10 questions)"| E["Server updates level status to 'published'"]
    E --> F["Level becomes immediately visible and playable for students"]
```

## UF-18 — Monitoring Student Progress

```mermaid
flowchart TD
    A["Classroom Detail -> 'Progress' Tab"] --> B["Server queries question_progress & level_progress"]
    B --> C["Display progress matrix of all students in the classroom:"]
    C --> D["- Status per level: Not Started / In Progress / Completed"]
    C --> E["- Total accumulated points per student"]
```

## UF-19 — Viewing Classroom Leaderboard

```mermaid
flowchart TD
    A["Classroom Detail -> 'Leaderboard' Tab"] --> B["Server queries classroom_leaderboard view for this classroom"]
    B --> C["Display student rankings ordered by: Total Score -> Completed Questions -> Total Attempts"]
```

---

# 3. Student Flows

## UF-20 — Student Dashboard Navigation

```mermaid
flowchart TD
    A["Student opens Dashboard /student/dashboard"] --> B{"Select Dashboard Action"}
    B -->|"Continue Playing (Continue Strip)"| C["Directly open next active uncompleted question UF-22"]
    B -->|"Levels"| D["Open Levels List /student/levels UF-21"]
    B -->|"My Progress"| E["Open Personal Progress /student/progress UF-25"]
    B -->|"Leaderboard"| F["Open Classroom Leaderboard /student/leaderboard UF-25"]
    B -->|"Leave Classroom"| G["Leave active classroom UF-26"]
```

## UF-21 — Level Selection & Sequential Progression

```mermaid
flowchart TD
    A["Student opens /student/levels"] --> B{"Display ordered level cards"}
    B --> C{"Student taps a level card"}
    C -->|"Locked Level"| D["Card shakes gently & toast shows 'Complete previous level first' (AF-06)"]
    C -->|"Unlocked or Completed Level"| E["Open question list for this level"]
    E --> F{"Any playable questions? (AF-08)"}
    F -->|"No questions available"| G["Show 'Questions not ready yet' message"]
    F -->|"Available"| H{"Student taps question tile"}
    H -->|"Locked Question"| I["Tile shakes gently & toast shows 'Complete previous question first' (AF-10)"]
    H -->|"Unlocked / Completed Question"| J["Open Gameplay UF-22"]
```

## UF-22 — MONSAKUN Gameplay & Card Arrangement

```mermaid
flowchart TD
    A["Open /student/play/[levelQuestionId]"] --> B["Server loads: Formula, Instruction, Empty Slots, Card Tray"]
    B --> C["Note: Answer keys and hint text are NOT sent to client"]
    C --> D["Student arranges cards into answer slots:"]
    D --> E["- Drag-and-drop card into slot"]
    D --> F["- Or Tap-to-place (tap card, then tap target slot)"]
    D --> G["- Swap cards between slots or remove card back to tray"]
    G --> H{"Are all slots filled?"}
    H -->|"No"| I["'Cek Jawaban' button remains disabled"] --> D
    H -->|"Yes"| J["'Cek Jawaban' button enables in bright yellow"]
    J --> K["Student clicks 'Cek Jawaban'"]
    K --> L["POST card sequence to /api/student/play/:id/attempts"]
    L --> M{"Server validates against ALL accepted sequences"}
    M -->|"Correct"| N["UF-24 Correct Answer & Scoring"]
    M -->|"Incorrect"| O["UF-23 Incorrect Answer & Hint"]
```

## UF-23 — Incorrect Answer, Hint, and Retry

```mermaid
flowchart TD
    A["Server records incorrect attempt (score = 0)"] --> B["Response: is_correct = false, hint_available = true"]
    B --> C["Client: Slots wiggle gently, card arrangement REMAINS intact"]
    C --> D["Show encouraging banner: 'Belum tepat. Coba susun lagi, ya!'"]
    D --> E{"Question has a hint?"}
    E -->|"Yes"| F["'💡 Petunjuk' button appears in top-right header"]
    E -->|"No"| G["Hint button does not appear"]
    F --> H{"Student clicks '💡 Petunjuk'?"}
    H -->|"No"| I["Student adjusts cards in slots directly"]
    H -->|"Yes"| J["Request hint text from server"]
    J --> K["Open Hint Popup dialog (child-friendly modal)"]
    K --> L["Student reads contextual hint and clicks 'Mengerti'"]
    L --> I
    I --> M["Student resubmits card arrangement by clicking 'Cek Jawaban' (UF-22)"]
```

## UF-24 — Correct Answer, Scoring, and Level Unlock

```mermaid
flowchart TD
    A["Server records correct attempt"] --> B["Award score based on attempt count (100 / 80 / 60 / 40)"]
    B --> C["Update question_progress: best_score updated, is_completed = true"]
    C --> D["Next question in this level unlocks automatically"]
    D --> E{"Are all questions in this level completed?"}
    E -->|"No"| F["Return level_completed = false, next_question_unlocked = true"]
    E -->|"Yes"| G["Update level_progress status to 'completed'"]
    G --> H["Automatically unlock next level if it exists (status = 'unlocked')"]
    F --> I["Client renders CorrectBurst celebration animation (stars & point count-up)"]
    H --> I
    I --> J["Navigate to Question Result /student/results/[attemptId]"]
    J --> K{"Student Action"}
    K -->|"Next Question"| L["Proceed to newly unlocked next question in active level"]
    K -->|"Back to Levels"| M["Return to Level Selection list"]
    K -->|"Replay"| N["Play question again for practice (best score preserved)"]
```

## UF-25 — Viewing Personal Progress & Classroom Leaderboard

```mermaid
flowchart TD
    A["Student opens Dashboard"] --> B{"Select Menu Card"}
    B -->|"My Progress"| C["Open /student/progress"]
    C --> D["View total points, completed questions, status per level"]
    B -->|"Leaderboard"| E["Open /student/leaderboard"]
    E --> F["View podium for top 3 and full classroom ranking list"]
    F --> G["Student's own row is prominently highlighted ('Kamu')"]
```

## UF-26 — Leaving Classroom

A student can belong to only one active classroom. To switch classrooms, the student must leave their current classroom:

```mermaid
flowchart TD
    A["Student on Dashboard /student/dashboard"] --> B["Click 'Leave Classroom' icon in header"]
    B --> C["Confirmation dialog: 'Are you sure you want to leave this classroom?'"]
    C -->|"Cancel"| A
    C -->|"Yes, Leave"| D["Server clears student session cookie in browser"]
    D --> E["Redirect to /join"]
    E --> F["Student is ready to join a new classroom with another code (UF-04)"]
```

---

# 4. Alternative Flows

| ID | Scenario | Trigger | System Response | User View |
|---|---|---|---|---|
| **AF-01** | **Invalid Classroom Code** | Student enters an incorrect, non-existent, or archived code. | Backend lookup fails (404/400); no classroom information leaked. | Friendly error: *"Kode kelas tidak ditemukan. Yuk, periksa kembali kodenya!"*. Student stays on code input step. |
| **AF-02** | **Student Already in Another Classroom** | Student with an active session attempts to join another classroom. | System detects active session token for another classroom. | Redirects to active classroom dashboard with notice: *"Kamu sedang berada di [Classroom Name]. Keluar kelas terlebih dahulu untuk ganti kelas."* |
| **AF-03** | **Student Leaves Classroom** | Student clicks *"Keluar Kelas"* from the dashboard header. | Server revokes and clears the student session cookie. | Redirects cleanly to `/join`. |
| **AF-04** | **Duplicate Student Name in Classroom** | Student enters a name already taken by another student in that same classroom. | Server detects name collision within the classroom. | Notice: *"Nama ini sudah terdaftar di kelas ini. Tambahkan nama belakang atau inisialmu, ya!"* (e.g. Budi S). |
| **AF-05** | **Incorrect Answer on Gameplay** | Submitted card sequence does not match any accepted answer sequences. | Server records attempt with score 0; correct sequences remain confidential. | Slots wiggle gently, card arrangement is preserved, banner reads *"Belum tepat. Coba susun lagi, ya!"*, hint button appears if a hint exists. |
| **AF-06** | **Locked Level** | Student attempts to access or click a level that has not yet been unlocked. | Server denies access to locked level resources (403). | Level card shakes gently + toast: *"Selesaikan level sebelumnya dulu, ya!"*. |
| **AF-07** | **Empty Classroom** | Teacher opens students or progress tab on a newly created classroom with no enrolled students. | Query returns zero student records. | Friendly empty state with large projector code, copy button, and guide: *"Bagikan kode ini kepada siswa untuk mulai bergabung"*. |
| **AF-08** | **Level Without Available Questions** | Teacher publishes a level before placing any questions into it. | Question list for the level is empty. | Student sees notice: *"Soal belum tersedia. Tunggu gurumu menyiapkannya, ya!"*. |
| **AF-09** | **Network Failure During Submission** | Internet connection drops while submitting an answer. | HTTP request times out on client. | Submit button re-enables with alert: *"Oops, koneksi terputus. Yuk, coba tekan Cek Jawaban lagi!"*. Card arrangement is preserved. |
| **AF-10** | **Locked Question** | Student attempts to open a question whose previous question in that level is not yet completed. | Server denies access to locked question (403). | Question tile shakes gently + toast: *"Selesaikan soal sebelumnya dulu, ya!"*. |

---

# 5. Key Sequence Diagrams

## 5.1 Answer Submission Flow (Student → Backend → Evaluation)

```mermaid
sequenceDiagram
    autonumber
    actor S as Student (Browser)
    participant API as Route Handler (/api/student/play/.../attempts)
    participant DB as Supabase PostgreSQL

    S->>API: POST /attempts { submitted_card_ids } + session_cookie
    API->>DB: Validate student session token & classroom ownership
    API->>DB: Fetch required_slots & question_answer_sequences
    Note over API: Compare submitted card codes with accepted signatures
    alt Correct Answer
        API->>DB: Record attempt in attempts (is_correct=true, score_awarded)
        API->>DB: Update question_progress (best_score, is_completed=true)
        API->>DB: Check if all questions in the level are completed
        opt All Level Questions Completed
            API->>DB: Update level_progress = completed
            API->>DB: Unlock next level in classroom (status = unlocked)
        end
        API-->>S: JSON { is_correct: true, score: 100, level_completed: bool }
        S->>S: Render CorrectBurst celebration & navigate to Question Result
    else Incorrect Answer
        API->>DB: Record attempt in attempts (is_correct=false, score_awarded=0)
        API->>DB: Increment total_attempts in question_progress
        API-->>S: JSON { is_correct: false, hint_available: bool }
        S->>S: Slot wiggle, card arrangement kept, display hint button
    end
```

## 5.2 Hint Request Flow

```mermaid
sequenceDiagram
    autonumber
    actor S as Student
    participant API as Route Handler (/api/student/play/.../hint)
    participant DB as Supabase PostgreSQL

    S->>API: POST /hint (Student clicks 💡 Petunjuk button)
    API->>DB: Verify student made at least 1 incorrect attempt on this question
    alt Eligible
        API->>DB: Fetch hint column text from questions table
        API-->>S: JSON { hint: "Hint text..." }
        S->>S: Display Hint Popup modal (does not decrease score)
    else Not Eligible
        API-->>S: 403 Forbidden (Hint not yet available)
    end
```
