# 🎮 MONSAKUN — Pembagian Tugas Tim

> Proyek: MONSAKUN Web App (Next.js App Router + Supabase PostgreSQL)
> Total Beban: 100% | Pembagian: **35% / 35% / 30%** (**3 Fitur & 3 Branch per Anggota**)
> Setiap anggota mengerjakan fullstack (Frontend + Backend Route Handlers) per fitur masing-masing agar tidak ada konflik antar branch dan modul.

---

## 🧭 Prinsip Pembagian

| Prinsip | Keterangan |
|---------|-----------|
| **Satu fitur, satu orang** | Tidak ada fitur yang dikerjakan dua orang bersamaan |
| **Satu fitur, satu branch** | Setiap orang memegang **3 branch** fitur; merge ke `develop` satu per satu |
| **Dependency jelas** | Fitur yang menjadi dependency dikerjakan lebih dulu dan di-merge sebelum fitur lain mulai |
| **Shared code = main/develop only** | Schema DB, env config, shared types (`src/types/`), Zod validations (`src/lib/validations/`), dan Supabase helpers hanya di `main`/`develop` — tidak duplikasi di branch fitur |

---

## 📋 Ringkasan Pembagian

| # | Anggota | Fitur (3 Branch / Orang) | Beban |
|---|---------|--------------------------|-------|
| 1 | **Anggota A** | **F01** Teacher Auth & Landing + **F02** Student Join & Leave + **F03** Teacher Shell & Classroom CRUD | **35%** |
| 2 | **Anggota B** | **F04** Sequential Level (1–5) + **F05** Bank Soal & Default Picker + **F06** Custom Question Editor & Preview | **35%** |
| 3 | **Anggota C** | **F07** Student Shell & Level Selection + **F08** MONSAKUN Gameplay & Hint + **F09** Progress & Leaderboard | **30%** |

---

---

# 👤 ANGGOTA A — 35% (3 Branch)

**PIC:** *(isi nama)*
**Tanggung Jawab:** Foundation, Autentikasi & Manajemen Kelas

> Mengerjakan tulang punggung akses sistem: Landing Page, autentikasi guru, sistem join siswa tanpa akun, layout dashboard guru, dan CRUD kelas. Prioritas merge paling awal karena menjadi fondasi bagi Anggota B dan C.

---

### F01 — Public Entry & Teacher Authentication

**Branch:** `feature/f01-teacher-auth`

| Sub-Fitur | Detail |
|-----------|--------|
| F01.1 Landing Page | Halaman awal (`/`) dengan 2 jalur jelas: **Saya Siswa** dan **Saya Guru** |
| F01.2 Teacher Register & Login | Register, Login (Email + Password via Supabase Auth), Logout |
| F01.3 Auth Middleware | Proteksi rute `/teacher/*` agar user yang belum login diarahkan ke `/login` |

**Backend scope:**
- Integrasi Supabase Auth (`signUp`, `signInWithPassword`, `signOut`)
- Middleware proteksi rute `/teacher/*`
- Tabel: `teachers` (otomatis via trigger `on_auth_user_created`)

**Frontend scope:**
- Page: `/`, `/login`, `/register`
- Component: LandingHero, TeacherAuthForm

---

### F02 — Student Join System & Session

**Branch:** `feature/f02-student-join`
**Dependency:** F01 selesai (struktur route & cookie helper siap)

| Sub-Fitur | Detail |
|-----------|--------|
| F02.1 Join Classroom (2-Step) | Input Kode Kelas (6 karakter) → validasi → input Nama Siswa (tanpa email/password/PIN) |
| F02.2 Student Session Cookie | Terbitkan `session_token` via `httpOnly` cookie & proteksi rute `/student/*` |
| F02.3 Student Profile & Leave | Tampilan identitas siswa (`/student/profile` atau sheet) & fitur **Keluar Kelas** |

**Backend scope:**
- `POST /api/student/join` (validasi kode kelas, cek duplikasi nama, buat record `students`, set session cookie)
- `POST /api/student/leave` (keluar dari kelas aktif, hapus cookie sesi)
- `GET /api/student/session` (validasi token sesi siswa aktif)
- Tabel: `students`

**Frontend scope:**
- Page: `/join`, `/student/profile`
- Component: StudentJoinStepper, LeaveClassroomDialog

---

### F03 — Teacher Shell, Dashboard & Classroom Management

**Branch:** `feature/f03-teacher-classroom`
**Dependency:** F01 harus sudah di-merge ke `develop`

| Sub-Fitur | Detail |
|-----------|--------|
| F03.1 Teacher Shell & Sidebar | Layout manajemen guru dengan 3 menu utama: **Dashboard**, **Kelas**, **Bank Soal** (isi menu disesuaikan dengan prototype) |
| F03.2 Teacher Dashboard | Ringkasan stat cards (jumlah kelas, siswa aktif, level terpublikasi) & daftar kelas |
| F03.3 Classroom CRUD & Code | Buat/edit/arsip kelas (tanpa `grade_level`), auto-generate kode kelas 6 karakter, copy code & Projector Mode |
| F03.4 Student Management | Daftar siswa di dalam kelas (`/teacher/classrooms/[id]/students`), cari nama, dan keluarkan siswa |

**Backend scope:**
- `GET /api/teacher/dashboard`
- `GET|POST /api/teacher/classrooms`
- `GET|PATCH|DELETE /api/teacher/classrooms/[id]`
- `GET /api/teacher/classrooms/[id]/students`
- `DELETE /api/teacher/classrooms/[id]/students/[studentId]`
- Tabel: `classrooms`, `students` (read & remove)

**Frontend scope:**
- Layout: `TeacherSidebarLayout` (shared untuk Anggota B pada halaman `/teacher/*`)
- Page: `/teacher/dashboard`, `/teacher/classrooms`, `/teacher/classrooms/[id]`, `/teacher/classrooms/[id]/students`
- Component: ClassroomCard, CreateClassroomModal, ProjectorCodeModal, StudentTable

> ⚠️ **Koordinasi:** `TeacherSidebarLayout` dan Tabs Detail Kelas adalah shared component. Merge F03 ke `develop` dulu agar Anggota B dapat langsung menempelkan tab Levels dan halaman Bank Soal.

---

---

# 👤 ANGGOTA B — 35% (3 Branch)

**PIC:** *(isi nama)*
**Tanggung Jawab:** Curriculum Engine (5 Level Tetap & Pembuatan Soal)

> Mengerjakan inti penyusunan materi guru: penambahan Level 1–5 secara berurutan, menu Bank Soal & pemilihan soal bawaan, serta Custom Question Editor (3 slot, 5–7 kartu, multi-sequence) dan Question Preview.

---

### F04 — Sequential Level Management (Levels 1–5)

**Branch:** `feature/f04-level-management`
**Dependency:** F03 harus sudah di-merge ke `develop`

| Sub-Fitur | Detail |
|-----------|--------|
| F04.1 Sequential Level Add | Tambah level ke kelas secara berurutan dari **Level 1 → Level 5** (`level_templates` hardcoded dari DB) |
| F04.2 Level Detail View | Halaman detail level (`/teacher/classrooms/[id]/levels/[levelId]`) menampilkan tipe penalaran & daftar soal (3–10 soal) |
| F04.3 Publish & Draft Guard | Validasi: level hanya bisa di-publish jika sudah memiliki **3 hingga 10 soal valid** |
| F04.4 Safe Delete / Archive | Hapus level paling akhir (jika belum ada attempt siswa) atau arsipkan level |

**Backend scope:**
- `GET /api/teacher/level-templates` (ambil 5 definisi tetap Level 1–5)
- `GET|POST /api/teacher/classrooms/[id]/levels` (validasi penambahan berurutan 1–5)
- `GET|PATCH|DELETE /api/teacher/levels/[levelId]` (termasuk validasi 3–10 soal saat publish)
- Tabel: `level_templates`, `levels`

**Frontend scope:**
- Page: `/teacher/classrooms/[id]/levels`, `/teacher/classrooms/[id]/levels/[levelId]`
- Component: LevelList, AddNextLevelModal, PublishLevelButton, LevelReasoningBanner

---

### F05 — Bank Soal & Default Question Picker

**Branch:** `feature/f05-bank-soal`
**Dependency:** F04 harus sudah di-merge ke `develop`

| Sub-Fitur | Detail |
|-----------|--------|
| F05.1 Bank Soal Menu | Halaman `/teacher/questions` pada sidebar guru (tampilan dan isi disesuaikan dengan prototype) |
| F05.2 Default Question Picker | Di dalam menu level, guru dapat memilih soal bawaan (`is_default = true`) yang otomatis terfilter sesuai `level_number` (1–5) |
| F05.3 Attach & Reorder Soal | Sematkan soal bawaan ke level (3–10 soal/level) & atur urutan soal (posisi 1–10) |

**Backend scope:**
- `GET /api/teacher/questions/default?levelNumber=1..5` (dan endpoint Bank Soal)
- `POST /api/teacher/levels/[levelId]/questions/attach` (sematkan soal ke level; validasi maks 10 soal)
- `PATCH /api/teacher/levels/[levelId]/questions/reorder`
- `DELETE /api/teacher/levels/[levelId]/questions/[levelQuestionId]`
- Tabel: `questions` (read default), `level_questions`

**Frontend scope:**
- Page: `/teacher/questions`
- Component: DefaultQuestionPickerDrawer, SortableLevelQuestionList

---

### F06 — Custom Question Editor & Preview

**Branch:** `feature/f06-question-editor`
**Dependency:** F04 harus sudah di-merge ke `develop` (bisa paralel dengan F05)

| Sub-Fitur | Detail |
|-----------|--------|
| F06.1 Custom Question Form | Form editor di dalam level: rumus, instruksi, **3 slot wajib**, **5–7 opsi kartu** (A–G), multiple accepted sequences, hint opsional |
| F06.2 Live Preview | Panel kanan Live Preview yang memperbarui tampilan kartu & slot secara real-time saat guru mengetik |
| F06.3 Question Preview Mode | Simulasi pengerjaan soal langsung oleh guru (tanpa mencatat attempt ke database) |

**Backend scope:**
- `POST /api/teacher/levels/[levelId]/questions/custom` (buat soal custom otomatis terikat `level_number` level terkait & langsung masuk `level_questions`)
- `GET|PATCH /api/teacher/questions/[questionId]`
- Tabel: `questions`, `question_cards`, `question_answer_sequences`, `question_answer_sequence_cards`, `level_questions`

**Frontend scope:**
- Page: `/teacher/classrooms/[id]/levels/[levelId]/questions/new`, `/teacher/classrooms/[id]/levels/[levelId]/questions/[questionId]/edit`
- Component: QuestionEditorForm, LiveQuestionPreview, QuestionPreviewModal

---

---

# 👤 ANGGOTA C — 30% (3 Branch)

**PIC:** *(isi nama)*
**Tanggung Jawab:** Student Gameplay, Evaluasi & Gamifikasi

> Mengerjakan seluruh pengalaman bermain siswa yang interaktif dan ramah anak: Student Shell (tanpa sidebar), Dashboard Hub, navigasi sekuensial Level & Soal, Drag-and-Drop Gameplay (`@dnd-kit`), validasi skor di server, Hint Popup, Progress Tracking, dan Leaderboard Kelas.

---

### F07 — Student Shell, Dashboard & Level Selection

**Branch:** `feature/f07-student-dashboard`
**Dependency:** F02 dan F04 sudah di-merge (data `students` dan `levels` tersedia)

| Sub-Fitur | Detail |
|-----------|--------|
| F07.1 Student Shell | Layout ungu ceria tanpa sidebar, header dengan logo, tombol Home & Profile, font Fredoka + stiker 2D dekoratif |
| F07.2 Student Dashboard | Strip **Lanjut Main** + panel putih **2×2 Menu Tiles** (Main, Level, Progresku, Papan Skor) + ringkasan poin |
| F07.3 Level & Question Path | Daftar Level 1–5 (`published`) & daftar Soal 1–N di dalamnya dengan status sekuensial (`Selesai ✓`, `Terbuka`, `Terkunci 🔒`) |

**Backend scope:**
- `GET /api/student/dashboard` (info kelas, poin total, soal berikutnya yang belum selesai)
- `GET /api/student/levels` (daftar level published beserta status unlock & daftar soal berurutannya)
- Tabel: `level_progress` (read), `question_progress` (read)

**Frontend scope:**
- Layout: `StudentShellLayout` (`/student/*`)
- Page: `/student/dashboard`, `/student/levels`
- Component: ContinuePlayingStrip, StudentMenuGrid, LevelPathCard, QuestionNumberGrid

---

### F08 — MONSAKUN Gameplay, Server Validation & Hint System

**Branch:** `feature/f08-gameplay-engine`
**Dependency:** F05/F06 dan F07 harus sudah di-merge (soal dan slot sudah ada)

| Sub-Fitur | Detail |
|-----------|--------|
| F08.1 Gameplay Board | Tampilkan rumus target, instruksi, **3 slot jawaban wajib**, dan **5–7 kartu cerita** (tanpa huruf kode A–G di sisi siswa) |
| F08.2 Drag-and-Drop & Tap | Interaksi `@dnd-kit` (mouse, touch, keyboard) + alternatif *tap-to-place*, tukar posisi, dan tombol Kosongkan |
| F08.3 Answer Validation | Validasi urutan kartu di server terhadap `question_answer_sequences`, hitung skor (100/80/60/40), unlock soal & level berikutnya |
| F08.4 Hint & Feedback | Tombol **💡 Petunjuk** muncul setelah ≥1x salah (fetch teks hint via API), animasi feedback Benar/Salah, & halaman Question Result |

**Backend scope:**
- `GET /api/student/play/[levelQuestionId]` (ambil data soal aman tanpa kunci jawaban & tanpa hint)
- `POST /api/student/play/[levelQuestionId]/attempts` (validasi 3 kartu, cek signature, catat `attempts`, update `question_progress` & `level_progress`)
- `POST /api/student/play/[levelQuestionId]/hint` (verifikasi minimal 1x salah lalu kembalikan teks `hint`)
- `GET /api/student/results/[attemptId]`
- Tabel: `attempts`, `question_progress`, `level_progress`

**Frontend scope:**
- Page: `/student/play/[levelQuestionId]`, `/student/results/[attemptId]`
- Component: GameplayBoard, AnswerSlotZone, SentenceCardTray, HintPopupModal, FeedbackOverlay

---

### F09 — Progress Tracking & Classroom Leaderboard

**Branch:** `feature/f09-progress-leaderboard`
**Dependency:** F03 dan F08 sudah di-merge (data `attempts` dan `question_progress` tersedia)

| Sub-Fitur | Detail |
|-----------|--------|
| F09.1 Student Progress | Halaman `/student/progress`: total skor, level & soal selesai, serta riwayat pengerjaan |
| F09.2 Student Leaderboard | Halaman `/student/leaderboard`: podium Top 3 + daftar peringkat kelas dengan baris siswa aktif disorot |
| F09.3 Teacher Progress View | Tab Progress di Detail Kelas (`/teacher/classrooms/[id]/progress`): matriks progres siswa × level & detail attempt siswa |
| F09.4 Teacher Leaderboard | Tab Leaderboard di Detail Kelas (`/teacher/classrooms/[id]/leaderboard`): tabel peringkat lengkap |

**Backend scope:**
- `GET /api/student/progress`
- `GET /api/student/leaderboard` (query view `classroom_leaderboard`)
- `GET /api/teacher/classrooms/[id]/progress`
- `GET /api/teacher/classrooms/[id]/leaderboard`
- Tabel/View: `classroom_leaderboard`, `question_progress`, `level_progress`, `attempts` (read-only)

**Frontend scope:**
- Page: `/student/progress`, `/student/leaderboard`, `/teacher/classrooms/[id]/progress`, `/teacher/classrooms/[id]/leaderboard`
- Component: LeaderboardPodium, LeaderboardTable, StudentProgressMatrix, AttemptHistoryList

---

---

## 🌿 Branch Strategy

```
main
 └── develop
      ├── feature/f01-teacher-auth           ← Anggota A (1/3) — merge 1st
      ├── feature/f02-student-join           ← Anggota A (2/3) — after f01
      ├── feature/f03-teacher-classroom      ← Anggota A (3/3) — after f01
      ├── feature/f04-level-management       ← Anggota B (1/3) — after f03
      ├── feature/f05-bank-soal              ← Anggota B (2/3) — after f04
      ├── feature/f06-question-editor        ← Anggota B (3/3) — after f04
      ├── feature/f07-student-dashboard      ← Anggota C (1/3) — after f02 & f04
      ├── feature/f08-gameplay-engine        ← Anggota C (2/3) — after f05, f06 & f07
      └── feature/f09-progress-leaderboard   ← Anggota C (3/3) — after f03 & f08
```

### Aturan Branch

| Aturan | Detail |
|--------|--------|
| Dari mana branch dibuat | Selalu dari `develop` terbaru (`git checkout -b feature/fXX-nama develop`) |
| Naming convention | `feature/f[nomor]-[nama-singkat]` — huruf kecil, pisah dengan `-` |
| Merge target | Selalu ke `develop`, bukan ke `main` |
| `main` | Hanya untuk release yang sudah stabil |
| Tidak boleh | Edit file shared (`supabase/migrations/*`, `src/types/*`, `src/lib/validations/*`) langsung dari branch fitur tanpa koordinasi — buka PR ke `develop` dahulu |
| Konflik prevention | Setiap orang handle tabel yang berbeda — tidak ada dua orang yang menulis logic CRUD tabel yang sama |

### Setup Awal (Sebelum Branch Fitur Dibuat)

Di branch `develop` (sudah disiapkan di fondasi saat ini):
- Struktur folder Next.js App Router + Tailwind + shadcn/ui
- Migration SQL & Seed (`level_templates` 1–5 & contoh soal bawaan)
- `.env.example` & Supabase clients (`client.ts`, `server.ts`, `admin.ts`)
- Types (`src/types/database.ts`) & Validations (`src/lib/validations/*.ts`)

Langkah berikutnya: buat repository GitHub, push `main` & `develop`, jalankan SQL migration + seed di Supabase, lalu seluruh anggota pull `develop` sebelum membuat branch fitur masing-masing.

---

## ⚠️ Tabel Kepemilikan (Anti-Konflik)

Tabel ini memastikan tidak ada dua orang yang menulis logic mutasi (insert/update/delete) pada tabel yang sama di waktu yang sama.

| Tabel / View | Owner (Write) | Reader Lain |
|---|---|---|
| `teachers`, `students` | Anggota A | Anggota C (validasi sesi siswa) |
| `classrooms` | Anggota A | Anggota B, Anggota C |
| `level_templates`, `levels` | Anggota B | Anggota A (count), Anggota C (student levels) |
| `questions`, `question_cards`, `question_answer_sequences`, `question_answer_sequence_cards`, `level_questions` | Anggota B | Anggota C (read soal aman & validasi di gameplay) |
| `attempts`, `question_progress`, `level_progress` | Anggota C | Anggota A & B (read status/count) |
| `classroom_leaderboard` (View) | Anggota C | — |

---

## 📅 Urutan Merge yang Disarankan

```
Sprint 1  →  F01 (A) ✓ → F02 (A) & F03 (A) mulai paralel
Sprint 2  →  F02 (A) ✓ & F03 (A) ✓ → F04 (B) mulai
Sprint 3  →  F04 (B) ✓ → F05 (B), F06 (B), F07 (C) mulai paralel
Sprint 4  →  F05 (B) ✓, F06 (B) ✓, F07 (C) ✓ → F08 (C) mulai
Sprint 5  →  F08 (C) ✓ → F09 (C) mulai & selesai ✓
Sprint 6  →  Integrasi akhir, penyesuaian prototype Bank Soal, Testing & Bugfix
```

---

## 📝 Cara Isi Notion

Salin tabel di bawah ini sebagai **database view** di Notion. Buat database baru dengan property berikut:

| Property | Tipe | Isi |
|----------|------|-----|
| Task Title | Title | Nama fitur, contoh: `F01 — Public Entry & Teacher Auth` |
| PIC | Person | Tag anggota tim |
| Division | Multi-select | Pilih dari: `Frontend`, `Backend`, `Database` |
| Status | Select | `To Do` / `In Progress` / `Done` |
| Priority | Select | `High` / `Medium` / `Low` |
| Start Date | Date | Tanggal mulai |
| Deadline | Date | Estimasi selesai |
| Progress | Number (0–100) | % progress |
| Deliverable | Text | Nama branch, contoh: `feature/f01-teacher-auth` |
| Dependency | Text | Fitur yang harus selesai dulu, contoh: `F01` |
| Notes | Text | Catatan teknis tambahan |

### Isian Notion (Copy-paste per row)

| Task Title | PIC | Division | Status | Priority | Deliverable | Dependency | Notes |
|-----------|-----|----------|--------|----------|-------------|------------|-------|
| F01 — Public Entry & Teacher Auth | Anggota A | Backend, Frontend | To Do | High | `feature/f01-teacher-auth` | — | Landing page, register/login guru, middleware `/teacher/*` |
| F02 — Student Join & Session | Anggota A | Backend, Frontend | To Do | High | `feature/f02-student-join` | F01 | Join 2-step kode kelas + nama, cookie `httpOnly`, Leave Classroom |
| F03 — Teacher Shell & Classroom CRUD | Anggota A | Backend, Frontend | To Do | High | `feature/f03-teacher-classroom` | F01 | Sidebar (Dashboard, Kelas, Bank Soal), kode kelas 6 char, manajemen siswa |
| F04 — Sequential Level Management | Anggota B | Backend, Frontend | To Do | High | `feature/f04-level-management` | F03 | Level 1–5 dari `level_templates`, publish wajib 3–10 soal |
| F05 — Bank Soal & Default Picker | Anggota B | Backend, Frontend | To Do | High | `feature/f05-bank-soal` | F04 | Menu Bank Soal (sesuai prototype), pilih soal bawaan ke level & reorder |
| F06 — Custom Question Editor & Preview | Anggota B | Backend, Frontend | To Do | High | `feature/f06-question-editor` | F04 | Editor soal di dalam level (3 slot, 5–7 kartu, multi-sequence) + Live Preview |
| F07 — Student Shell & Level Selection | Anggota C | Backend, Frontend | To Do | High | `feature/f07-student-dashboard` | F02, F04 | Student UI tanpa sidebar, hub 2×2, unlock level & soal berurutan |
| F08 — MONSAKUN Gameplay & Hint | Anggota C | Backend, Frontend | To Do | High | `feature/f08-gameplay-engine` | F05, F06, F07 | Drag-and-drop `@dnd-kit`, validasi server, skor 100/80/60/40, hint popup |
| F09 — Progress & Leaderboard | Anggota C | Backend, Frontend | To Do | Medium | `feature/f09-progress-leaderboard` | F03, F08 | Progres & leaderboard untuk tampilan siswa maupun guru |
