# MONSAKUN — Product Requirements Document (PRD)

| | |
|---|---|
| **Document version** | 2.0 (Simplified for Web Programming Capstone / Tugas Besar) |
| **Status** | Final Specification |
| **Companion documents** | `design.md`, `database-schema.md`, `user-flow.md` |
| **Primary Focus** | Next.js/React, Component-based UI, REST API, Supabase PostgreSQL, CRUD, State Management & Educational Gameplay |

> **Conventions**
> - `FR-xxx`: Functional Requirement, `NFR-xxx`: Non-Functional Requirement, `BR-xxx`: Business Rule, `AC-xxx`: Acceptance Criterion.
> - Priority: **MVP** = Wajib untuk implementasi tugas besar. **Post-MVP** = Dipertimbangkan untuk pengembangan berikutnya.
> - `OD-xxx` = **OPEN DECISION**. Keputusan teknis/produk yang belum dikunci secara permanen dan ditandai secara eksplisit.
> - Penamaan tabel dan kolom mengacu pada `database-schema.md`. Rute dan halaman mengacu pada `design.md`. Alur mengacu pada `user-flow.md`.

---

## Table of Contents

1. [Product Overview](#1-product-overview)
2. [Product Objectives](#2-product-objectives)
3. [Target Users](#3-target-users)
4. [User Personas](#4-user-personas)
5. [Roles and Permissions](#5-roles-and-permissions)
6. [Business Rules](#6-business-rules)
7. [Core Features](#7-core-features)
8. [Functional Requirements](#8-functional-requirements)
9. [Gameplay Requirements](#9-gameplay-requirements)
10. [Question Management](#10-question-management)
11. [Hint System](#11-hint-system)
12. [Scoring and Progression](#12-scoring-and-progression)
13. [Leaderboard](#13-leaderboard)
14. [Progress Tracking](#14-progress-tracking)
15. [Non-Functional Requirements](#15-non-functional-requirements)
16. [Acceptance Criteria](#16-acceptance-criteria)
17. [MVP Scope](#17-mvp-scope)
18. [Future Considerations](#18-future-considerations)
19. [Open Decisions Register](#19-open-decisions-register)
20. [Traceability Matrix](#20-traceability-matrix)

---

## 1. Product Overview

**MONSAKUN** adalah platform permainan edukasi matematika berbasis web yang melatih kemampuan penalaran matematis siswa Sekolah Dasar (SD) melalui penyusunan soal cerita aritmetika (*arithmetic word-problem construction*) menggunakan pendekatan **Problem Posing**.

Dalam setiap soal, siswa diberikan ekspresi matematika target (contoh: `15 + 12 = ?`) beserta instruksi pengerjaan. Siswa kemudian menyusun **3 kartu kalimat (*sentence cards*)** dari **5–7 pilihan kartu** ke dalam **3 slot jawaban (*answer slots*)**, sehingga membentuk soal cerita yang padu dan sesuai dengan ekspresi matematika dan tipe penalaran level tersebut. Sebagian kartu berfungsi sebagai pengecoh (*distractors*). Sebuah soal dapat memiliki lebih dari satu susunan urutan jawaban yang benar (*multiple accepted answer sequences*).

Platform beroperasi dalam struktur berbasis kelas (*classroom-based*):

```
Classroom → Levels (1–5) → Questions (3–10 per level)
```

- **Guru** membuat kelas (*classroom*), memperoleh kode kelas (*classroom code*), menambahkan level secara berurutan dari **Level 1 hingga Level 5** (dengan nama dan deskripsi tipe penalaran yang sudah ditentukan di database), lalu di dalam menu level tersebut guru memilih **soal bawaan (*default questions*)** atau membuat **soal mandiri (*custom questions*)** (3–10 soal per level), serta memantau progres dan leaderboard kelas.
- **Siswa** bergabung ke kelas menggunakan **kode kelas** dan **nama siswa** tanpa perlu registrasi akun email/password, lalu memainkan level secara **berurutan (*sequential*)** dengan percobaan tanpa batas (*unlimited attempts*) dan tanpa batas waktu (*no timer*).
- Siswa dan guru dapat melihat **leaderboard kelas** dan riwayat progres.

MONSAKUN difokuskan sebagai aplikasi tugas besar Pemrograman Web yang mendemonstrasikan implementasi full-stack modern: Next.js (App Router), React, REST API, Supabase PostgreSQL, state management, interaksi drag-and-drop, dan database relational integrity. MONSAKUN **bukan** Learning Management System (LMS) berskala besar.

### Tech Stack

- **Frontend & Framework:** Next.js (App Router), React 19 / React 18, TypeScript, Tailwind CSS, shadcn/ui
- **Icons & Typography:** Lucide React, Fredoka (Primary font), Inter (Data/table companion font)
- **Interaction & Animation:** `@dnd-kit` (drag-and-drop dengan sensor mouse, touch, dan keyboard), Motion (`framer-motion` / `motion`)
- **Backend & API:** Next.js Route Handlers (REST API), Zod validation
- **Database & Auth:** Supabase PostgreSQL, Supabase Auth (khusus Guru dengan email & password), custom server-managed session untuk Siswa

---

## 2. Product Objectives

| ID | Objective | Indikator Keberhasilan |
|---|---|---|
| OBJ-1 | Menyediakan gameplay penyusunan kartu MONSAKUN yang interaktif dan mudah diakses siswa SD. | Siswa dapat menyelesaikan soal menggunakan drag-and-drop maupun tap-to-place di desktop maupun tablet tanpa kesulitan teknis. |
| OBJ-2 | Memfasilitasi guru dalam mengelola kelas, level, dan soal secara mandiri. | Guru dapat membuat kelas, membagikan kode kelas, menambahkan level (1–5), dan memilih soal bawaan atau membuat soal custom langsung di dalam menu level. |
| OBJ-3 | Menerapkan 5 level penalaran matematis terstruktur dengan jumlah soal dinamis per level. | Sistem menyediakan 5 definisi level tetap (Level 1–5) di database, sementara guru menentukan secara dinamis 3–10 soal per level dan 5–7 opsi kartu per soal. |
| OBJ-4 | Mencatat riwayat pengerjaan, skor terbaik, dan progres siswa. | Setiap attempt tersimpan secara historis; skor terbaik dan status penyelesaian level tersimpan akurat. |
| OBJ-5 | Meningkatkan motivasi belajar melalui leaderboard kelas. | Siswa dan guru dapat melihat peringkat teman sekelas berdasarkan skor capaian. |
| OBJ-6 | Memenuhi standar tugas besar Pemrograman Web. | Menunjukkan arsitektur komponen rapi, REST API terstruktur, integrasi frontend-backend aman, dan integritas database relasional. |

---

## 3. Target Users

| Kelompok Pengguna | Deskripsi | Kebutuhan Utama |
|---|---|---|
| **Siswa SD** | Memainkan MONSAKUN di sekolah atau di rumah. Tidak memiliki email pribadi. Menggunakan komputer sekolah, laptop, atau tablet. | Akses mudah tanpa password/email, target sentuh besar, teks ramah anak, umpan balik positif, bantuan petunjuk (*hint*), dan visual menyenangkan. |
| **Guru Matematika** | Mengelola satu atau beberapa kelas, menyusun level dan soal latihan, dan memantau pemahaman siswa. | Login sederhana, pembuatan kelas cepat, kode kelas mudah dibagikan, fleksibilitas soal bawaan & custom di dalam level, pemantauan progres siswa dan leaderboard. |

---

## 4. User Personas

### 4.1 Salsa — Siswa SD
- Memainkan MONSAKUN di laboratorium komputer sekolah atau tablet.
- Tidak memiliki akun email pribadi dan sering lupa jika harus mengingat password yang rumit.
- Mudah berkecil hati jika mendapat peringatan kesalahan yang mencolok; senang melihat bintang dan namanya masuk di papan peringkat kelas.
- **Kebutuhan:** Cukup masukkan kode kelas dan nama untuk mulai bermain, tampilan kartu besar dan jelas, petunjuk (*hint*) saat bingung, dan kesempatan mencoba berkali-kali tanpa rasa takut salah.

### 4.2 Bu Ratna — Guru Matematika SD
- Mengajar beberapa rombel kelas (misal: Kelas A, Kelas B).
- Membutuhkan platform yang langsung dapat digunakan dengan soal bawaan per level, namun tetap memiliki fleksibilitas membuat soal sendiri langsung di dalam level kelasnya.
- Menampilkan kode kelas di layar proyektor ruang kelas agar siswa langsung bergabung.
- **Kebutuhan:** Login email/password praktis, dashboard manajemen kelas dengan sidebar terstruktur, kemudahan memasukkan soal bawaan ke level, editor soal dengan validasi otomatis, serta rekap skor dan progres siswa per kelas.

---

## 5. Roles and Permissions

Hanya terdapat **dua role**: **Teacher (Guru)** dan **Student (Siswa)**. Tidak ada Admin role.

### 5.1 Role Summary

| Role | Mekanisme Autentikasi | Tipe Antarmuka | Navigasi Utama |
|---|---|---|---|
| **Teacher** | Supabase Auth (Email + Password) | Management Dashboard (dengan Sidebar) | Sidebar: Dashboard, Kelas, Bank Soal (isi menu disesuaikan dengan prototype; pengelolaan level dan soal kelas dilakukan di dalam menu Kelas) |
| **Student** | Identitas berbasis Kode Kelas + Nama Siswa (Session Token cookie/storage) | Student Interface (**tanpa Sidebar**) | Hub Navigation Cards di Student Dashboard |

### 5.2 Permission Matrix

| Kemampuan / Fitur | Teacher | Student |
|---|:-:|:-:|
| Registrasi akun (Email + Password) | ✅ | ❌ |
| Login dengan Email + Password | ✅ | ❌ |
| Bergabung ke kelas dengan Kode Kelas + Nama | ❌ | ✅ |
| Membuat & mengelola banyak kelas | ✅ (milik sendiri) | ❌ |
| Melihat & menyalin kode kelas | ✅ (kelas sendiri) | ❌ |
| Mengelola siswa dalam kelas (lihat daftar, keluarkan siswa) | ✅ (kelas sendiri) | ❌ |
| Membuat & mengatur urutan level dalam kelas | ✅ (kelas sendiri) | ❌ |
| Memilih soal bawaan (*default questions*) untuk dimasukkan ke level | ✅ | ❌ |
| Membuat soal mandiri (*custom questions*) | ✅ | ❌ |
| Mengatur urutan soal dalam level | ✅ | ❌ |
| Membuka preview soal (*test play* tanpa mencatat attempt) | ✅ | ❌ |
| Memainkan level yang terbuka (*unlocked & published*) | ❌ | ✅ (kelas aktif) |
| Membuka petunjuk (*hint*) setelah percobaan salah | ❌ | ✅ |
| Mengirimkan jawaban kartu (*submit attempt*) | ❌ | ✅ |
| Melihat skor & riwayat pengerjaan pribadi | ❌ | ✅ |
| Melihat rekap progres siswa dalam kelas | ✅ (kelas sendiri) | ❌ |
| Melihat leaderboard kelas | ✅ (kelas sendiri) | ✅ (kelas aktif) |
| Keluar dari kelas aktif (*leave classroom*) | ❌ | ✅ |
| Mengubah skor secara langsung / manipulasi manual | ❌ | ❌ |

### 5.3 Authorization Principles
1. Seluruh validasi otorisasi dan penilaian jawaban dilakukan di **sisi server (Route Handlers)**. Client hanya menyajikan UI state.
2. Guru hanya dapat membaca dan memodifikasi data kelas, level, soal custom, dan siswa yang terkait dengan `teacher_id = auth.uid()`.
3. Siswa hanya dapat berinteraksi dengan kelas tempat ia terdaftar aktif melalui validasi token sesi siswa di sisi server.
4. Kunci rahasia Supabase (*service-role key*) hanya berjalan di environment server dan tidak boleh diekspos ke client bundle.
5. Kunci jawaban dan urutan solusi yang benar **tidak pernah dikirim ke client siswa** sebelum validasi selesai.

---

## 6. Business Rules

| ID | Aturan Bisnis |
|---|---|
| **BR-001** | Tidak ada entitas, tabel, rute, atau konsep Module. Hirarki sistem adalah `Classroom → Levels → Questions`. |
| **BR-002** | Jumlah level per kelas maksimal **5 level tetap (Level 1–5)** yang ditambahkan secara berurutan (harus mulai dari Level 1). Nama dan deskripsi tiap level sudah ditentukan secara tetap di database sesuai tipe penalaran matematisnya. |
| **BR-003** | Di dalam tiap level, guru dapat menambahkan **minimal 3 soal dan maksimal 10 soal** secara dinamis (dari soal bawaan sesuai level atau soal custom yang dibuat di menu level tersebut). Tidak ada menu pembuatan soal terpisah di sidebar dashboard guru. |
| **BR-003a** | Setiap soal wajib memiliki **3 slot jawaban (`required_slots = 3`)** dan **5 hingga 7 pilihan kartu** (dinamis ditentukan guru saat membuat soal). |
| **BR-004** | Siswa bergabung ke kelas menggunakan **Kode Kelas + Nama Siswa**. Tidak ada registrasi email, password, maupun PIN akun siswa. |
| **BR-005** | Satu siswa hanya terdaftar dalam **satu kelas aktif** pada satu waktu (*single active classroom*). |
| **BR-006** | Jika siswa ingin bergabung ke kelas lain, siswa harus **keluar dari kelas sebelumnya** (*leave classroom*). |
| **BR-007** | Level dan soal di dalam level harus diselesaikan secara **berurutan (*sequential*)**. Di dalam level yang terbuka, Soal 1 langsung terbuka; Soal berikutnya ($k+1$) baru terbuka jika Soal sebelumnya ($k$) telah berhasil diselesaikan (*completed*). Level berikutnya baru terbuka jika seluruh soal pada level sebelumnya telah diselesaikan. Soal yang telah diselesaikan dapat dimainkan kembali (*replayable*). |
| **BR-008** | Percobaan pengerjaan soal tidak terbatas (**unlimited attempts**). Tidak ada penalti permanen atau blokir jika salah. |
| **BR-009** | **Tidak ada timer** wajib yang membatasi pengerjaan soal. |
| **BR-010** | Setiap soal memiliki **maksimal satu petunjuk (*hint*)** opsional (disimpan sebagai kolom teks, tanpa tabel petunjuk terpisah). |
| **BR-011** | Tombol petunjuk baru muncul **setelah siswa melakukan minimal satu kali percobaan salah** pada soal tersebut. |
| **BR-012** | Petunjuk ditampilkan **hanya jika siswa menekan tombol petunjuk**, tidak pernah muncul otomatis. Mengakses petunjuk tidak mengurangi poin secara langsung. |
| **BR-013** | Tidak ada sistem petunjuk bertingkat (*progressive hints*). Petunjuk yang sama dapat diakses pada percobaan berikutnya. |
| **BR-014** | Satu soal dapat memiliki **lebih dari satu urutan susunan kartu yang benar** (*multiple correct answer sequences*). |
| **BR-015** | Leaderboard hanya berlaku **per kelas (*per-classroom only*)**. Tidak ada leaderboard global lintas kelas. |
| **BR-016** | Perhitungan skor menggunakan **skor terbaik (*best score*)** per soal. Mengulang soal yang sudah selesai tidak akan menurunkan skor terbaik yang pernah diraih. |
| **BR-017** | Antarmuka Guru menggunakan **Management Dashboard dengan Sidebar**. |
| **BR-018** | Antarmuka Siswa menggunakan **Student Dashboard tanpa Sidebar** (*card-based hub*). |
| **BR-019** | Font utama seluruh sistem adalah **Fredoka**. Data tabel guru dapat menggunakan sans-serif pendamping (Inter). |
| **BR-020** | Visualisasi menggunakan gaya **flat 2D illustration** dengan stiker kawaii dekoratif. Tidak ada 3D rendering dan tidak ada maskot utama yang bertindak sebagai pemandu/narator. |
| **BR-021** | Validasi jawaban dan penentuan kebenaran susunan kartu dilakukan sepenuhnya di **sisi server (REST API)**. |
| **BR-022** | Setiap percobaan pengerjaan (*attempt*) dicatat secara historis untuk keperluan rekap progres dan audit. |

---

## 7. Core Features

| ID | Fitur | Role Utama | Ringkasan Fungsional |
|---|---|---|---|
| **CF-1** | Teacher Authentication | Teacher | Login email & password sederhana untuk guru via Supabase Auth. |
| **CF-2** | Classroom Management | Teacher | Membuat kelas, mendapatkan kode kelas unik, mengelola daftar siswa kelas. |
| **CF-3** | Student Join System | Student | Bergabung kelas via kode kelas dan input nama siswa, auto-generate identitas & sesi siswa. |
| **CF-4** | Level Management | Teacher | Membuat level, mengatur urutan (drag-and-drop reorder), publish/draft level. |
| **CF-5** | Question Management | Teacher | Memilih soal bawaan dari database seed, membuat custom question, mengatur urutan soal, preview soal. |
| **CF-6** | MONSAKUN Game Engine | Student | Penyusunan kartu kalimat ke slot jawaban (drag-and-drop & tap-to-place), validasi multi-sequence di server. |
| **CF-7** | Hint System | Student | Akses petunjuk opsional setelah percobaan pertama salah tanpa penalti poin langsung. |
| **CF-8** | Scoring & Progression | Student, System | Pencatatan skor berbasis percobaan, penyimpanan best score, unlock level berurutan. |
| **CF-9** | Classroom Leaderboard | Student, Teacher | Papan peringkat per kelas berdasarkan total skor capaian dan soal terselesaikan. |
| **CF-10** | Student Progress Tracking | Student, Teacher | Siswa melihat progres pribadi; guru melihat rekap status penyelesaian siswa per kelas. |

---

## 8. Functional Requirements

### 8.1 Teacher Authentication & Account

| ID | Kebutuhan Fungsional | Role | Prioritas |
|---|---|---|---|
| FR-001 | Guru dapat mendaftar akun baru dengan email dan password. | Teacher | MVP |
| FR-002 | Guru dapat login dengan email dan password, serta diarahkan ke `/teacher/dashboard`. | Teacher | MVP |
| FR-003 | Guru dapat logout untuk mengakhiri sesi. | Teacher | MVP |
| FR-004 | Rute `/teacher/*` dilindungi middleware server; pengguna yang belum login akan dialihkan ke `/login`. | System | MVP |

### 8.2 Student Join & Session

| ID | Kebutuhan Fungsional | Role | Prioritas |
|---|---|---|---|
| FR-005 | Siswa dapat memasukkan kode kelas pada halaman `/join`. Sistem memvalidasi keberadaan dan status kelas. | Student | MVP |
| FR-006 | Jika kode kelas valid, siswa diminta memasukkan nama siswa untuk identifikasi. | Student | MVP |
| FR-007 | Sistem membuat rekaman siswa secara otomatis pada kelas terkait dan menerbitkan token sesi siswa (disimpan via httpOnly cookie / storage yang aman). | System | MVP |
| FR-008 | Siswa tidak memerlukan email, password, maupun PIN untuk bergabung atau berpartisipasi. | Student | MVP |
| FR-009 | Siswa hanya terhubung dengan satu kelas aktif. Jika siswa ingin berpindah kelas, siswa harus menggunakan fitur "Keluar Kelas" (*leave classroom*) terlebih dahulu. | Student | MVP |
| FR-010 | Rute `/student/*` mewajibkan sesi siswa yang valid pada kelas terkait; akses tanpa sesi akan dialihkan ke `/join`. | System | MVP |

### 8.3 Classroom Management

| ID | Kebutuhan Fungsional | Role | Prioritas |
|---|---|---|---|
| FR-011 | Guru dapat membuat kelas baru dengan mengisi nama kelas dan deskripsi opsional. | Teacher | MVP |
| FR-012 | Sistem menghasilkan kode kelas unik (6 karakter alfanumerik yang mudah dibaca) saat kelas dibuat. | System | MVP |
| FR-013 | Guru dapat melihat daftar seluruh kelas miliknya di `/teacher/classrooms`, lengkap dengan jumlah siswa dan jumlah level. | Teacher | MVP |
| FR-014 | Guru dapat melihat kode kelas, menyalin kode, dan menampilkannya dalam mode proyektor besar (*projector view*). | Teacher | MVP |
| FR-015 | Guru dapat mengedit informasi kelas (nama, deskripsi) dan mengarsipkan kelas. | Teacher | MVP |
| FR-016 | Guru dapat melihat daftar siswa yang terdaftar di kelasnya beserta ringkasan progres pengerjaannya. | Teacher | MVP |
| FR-017 | Guru dapat mengeluarkan siswa dari kelas (*remove student*). | Teacher | MVP |

### 8.4 Level Management

| ID | Kebutuhan Fungsional | Role | Prioritas |
|---|---|---|---|
| FR-018 | Guru dapat menambahkan level (Level 1–5) ke dalam kelas secara berurutan (harus dimulai dari Level 1, tidak bisa melompati level). Nama dan deskripsi level otomatis terisi dari definisi level di database. | Teacher | MVP |
| FR-019 | Urutan level mengikuti nomor level (1–5) sebagai urutan pembukaan (*sequential unlock*) bagi siswa. | Teacher, System | MVP |
| FR-020 | Guru dapat mempublikasikan level (*publish*) atau menyimpannya sebagai draf (*draft*). Hanya level yang memiliki **3 hingga 10 soal valid** yang dapat dipublikasikan. | Teacher | MVP |
| FR-021 | Siswa hanya dapat melihat dan memainkan level yang berstatus `published`. | Student | MVP |
| FR-022 | Guru dapat mengarsipkan atau menghapus level paling akhir yang belum memiliki attempt pengerjaan dari siswa. | Teacher | MVP |

### 8.5 Question Management (Di dalam Menu Level)

| ID | Kebutuhan Fungsional | Role | Prioritas |
|---|---|---|---|
| FR-023 | Database menyediakan sekumpulan soal bawaan (*default questions*) via seed data yang dikelompokkan berdasarkan nomor level (Level 1–5). | System | MVP |
| FR-024 | Di dalam menu level suatu kelas, guru dapat memilih soal bawaan yang sesuai dengan level tersebut untuk ditambahkan ke level (3–10 soal per level). | Teacher | MVP |
| FR-025 | Di dalam menu level suatu kelas, guru dapat membuat soal mandiri (*custom question*) menggunakan Question Editor visual; soal otomatis terikat pada tipe penalaran level tersebut. | Teacher | MVP |
| FR-026 | Setiap soal menyimpan: ekspresi matematika (`operation_expression`), teks instruksi, nomor level (`level_number` 1–5), jumlah slot wajib **3** (`required_slots = 3`), **5–7** kartu kalimat (`cards`), satu atau lebih urutan jawaban benar (`accepted_sequences` sepanjang 3 kartu), dan satu petunjuk opsional (`hint`). | Teacher, System | MVP |
| FR-027 | Editor soal memvalidasi kelayakan sebelum penyimpanan: kode kartu unik, jumlah kartu 5–7, teks kartu tidak kosong, minimal 1 urutan jawaban benar, dan panjang setiap urutan tepat 3 kartu. | Teacher | MVP |
| FR-028 | Guru dapat mengatur urutan soal (posisi 1–10) di dalam suatu level. | Teacher | MVP |
| FR-029 | Guru dapat melakukan *Question Preview* (simulasi interaksi pengerjaan kartu tanpa mencatat attempt ke database). | Teacher | MVP |

### 8.6 Gameplay & Answer Submission

| ID | Kebutuhan Fungsional | Role | Prioritas |
|---|---|---|---|
| FR-030 | Halaman gameplay memuat soal dengan menampilkan ekspresi matematika, instruksi, slot jawaban kosong, dan baki kartu (*card tray*). | Student | MVP |
| FR-031 | Payload soal ke client siswa **tidak pernah menyertakan urutan jawaban benar** maupun teks petunjuk sebelum tombol petunjuk diaktifkan. | System | MVP |
| FR-032 | Siswa dapat menyusun kartu ke slot menggunakan drag-and-drop (didukung mouse, touch, keyboard) atau tap-to-place. | Student | MVP |
| FR-033 | Siswa dapat mengganti, menukar, atau mengembalikan kartu dari slot ke baki kartu sebelum submit. | Student | MVP |
| FR-034 | Tombol submit dinonaktifkan sampai seluruh slot terisi kartu. | Student | MVP |
| FR-035 | Saat submit, server mencocokkan susunan kartu siswa terhadap seluruh alternatif urutan jawaban yang diterima pada soal tersebut. | System | MVP |
| FR-036 | Jika jawaban benar: server mencatat attempt berhasil, menghitung skor, memperbarui status progres, dan client menampilkan animasi umpan balik positif lalu mengarahkan ke halaman hasil (*Question Result*). | System, Student | MVP |
| FR-037 | Jika jawaban salah: server mencatat attempt salah, skor 0, susunan kartu tetap dipertahankan di slot agar siswa dapat memperbaiki, dan tombol petunjuk (*hint*) dimunculkan jika soal memiliki petunjuk. | System, Student | MVP |
| FR-038 | Siswa memiliki kesempatan mencoba tanpa batas (*unlimited attempts*) tanpa penalti timer. | Student | MVP |
| FR-039 | Siswa dapat memainkan kembali (*replay*) soal yang telah diselesaikan untuk latihan; skor terbaik yang pernah dicapai tidak akan berkurang. | Student | MVP |

### 8.7 Hint System

| ID | Kebutuhan Fungsional | Role | Prioritas |
|---|---|---|---|
| FR-040 | Tombol petunjuk hanya muncul jika soal memiliki petunjuk DAN siswa telah melakukan minimal 1 kali percobaan salah pada sesi soal tersebut. | Student | MVP |
| FR-041 | Teks petunjuk hanya dikirimkan oleh server saat siswa secara eksplisit menekan tombol petunjuk. | System | MVP |
| FR-042 | Petunjuk ditampilkan dalam dialog popup yang ramah anak dan mudah ditutup; menutup dialog tidak mengubah susunan kartu yang ada. | Student | MVP |
| FR-043 | Membuka petunjuk tidak mengurangi skor pengerjaan secara langsung. | System | MVP |

### 8.8 Scoring & Progression

| ID | Kebutuhan Fungsional | Role | Prioritas |
|---|---|---|---|
| FR-044 | Skor dihitung berdasarkan keberhasilan menyelesaikan soal dan jumlah percobaan yang dibutuhkan siswa. | System | MVP |
| FR-045 | Setiap attempt dicatat dalam tabel `attempts` secara append-only. | System | MVP |
| FR-046 | Sistem menyimpan dan memperbarui skor terbaik (*best score*) siswa per soal dalam tabel `question_progress`. | System | MVP |
| FR-047 | Soal dinyatakan selesai (*completed*) setelah berhasil dijawab benar minimal satu kali. | System | MVP |
| FR-048 | Level pertama yang berstatus published langsung terbuka bagi siswa. Di dalam level yang terbuka, soal pertama (posisi 1) langsung terbuka, sedangkan soal berikutnya baru terbuka secara berurutan setelah soal sebelumnya diselesaikan. | System | MVP |
| FR-049 | Level berikutnya terbuka (*unlocked*) secara otomatis saat seluruh soal pada level sebelumnya telah berhasil diselesaikan. | System | MVP |
| FR-050 | Siswa dapat melihat ringkasan kemajuan belajar pada halaman `/student/progress` (level aktif, level selesai, soal selesai, total skor). | Student | MVP |

### 8.9 Classroom Leaderboard

| ID | Kebutuhan Fungsional | Role | Prioritas |
|---|---|---|---|
| FR-051 | Leaderboard dihitung khusus untuk masing-masing kelas (*per-classroom leaderboard*). | System | MVP |
| FR-052 | Pemeringkatan diurutkan berdasarkan total skor terbaik, jumlah soal terselesaikan, dan jumlah percobaan. | System | MVP |
| FR-053 | Siswa dapat melihat leaderboard kelas di `/student/leaderboard` dengan baris miliknya disorot (*highlighted*). | Student | MVP |
| FR-054 | Guru dapat melihat leaderboard kelas di `/teacher/classrooms/[id]/leaderboard`. | Teacher | MVP |

### 8.10 User Interface

| ID | Kebutuhan Fungsional | Role | Prioritas |
|---|---|---|---|
| FR-055 | Antarmuka siswa **tidak memiliki sidebar**; menggunakan kartu navigasi (*hub*) di dashboard siswa. | Student | MVP |
| FR-056 | Antarmuka guru menggunakan sidebar navigasi profesional dengan 3 menu utama: **Dashboard**, **Kelas**, dan **Bank Soal** (detail isi menu disesuaikan dengan prototype). | Teacher | MVP |
| FR-057 | Menggunakan font Fredoka sebagai identitas visual utama, didukung warna ungu brand, elemen rounded, dan stiker kawaii 2D dekoratif. | All | MVP |

---

## 9. Gameplay Requirements

Alur pengerjaan gameplay:
1. Siswa membuka level yang telah terbuka (*unlocked*) pada kelasnya.
2. Siswa memilih soal yang telah terbuka (*unlocked*) dari daftar soal level. Soal dikerjakan secara berurutan: Soal 1 terbuka secara default, sedangkan soal berikutnya baru terbuka setelah soal sebelumnya berhasil diselesaikan.
3. Layar gameplay menampilkan:
   - Ekspresi matematika target (misal: `12 + 8 = ?`) pada badge formula visual.
   - Instruksi pengerjaan (misal: *"Susun 3 kartu menjadi soal cerita yang cocok dengan rumus"*).
   - Sejumlah slot jawaban kosong (bernomor ①, ②, ③...).
   - Baki kartu (*card tray*) berisi kartu-kartu kalimat (termasuk kartu pengecoh/distractor).
4. Siswa menyusun kartu ke dalam slot jawaban:
   - Melalui **drag-and-drop** interaktif.
   - Atau melalui **tap-to-place** (klik/ketuk kartu, lalu klik/ketuk slot tujuan).
   - Kartu yang sudah terpasang dapat ditukar antar-slot atau dihapus kembali ke baki.
5. Tombol *"Cek Jawaban"* menjadi aktif setelah semua slot terisi.
6. Saat submit:
   - Request dikirim ke endpoint REST API `/api/student/play/:levelQuestionId/attempts`.
   - Server memvalidasi terhadap semua kemungkinan urutan benar.
7. Respon feedback:
   - **Benar:** Animasi perayaan singkat (green badge, confetti/star burst), penambahan skor, lalu navigasi ke halaman *Question Result* dengan opsi *"Soal Berikutnya"* atau *"Kembali ke Level"*.
   - **Salah:** Animasi wiggle lembut pada slot, pesan penyemangat *"Belum tepat. Coba susun lagi, ya!"*, kartu tetap di slot, dan tombol petunjuk (*💡 Petunjuk*) muncul jika soal memiliki petunjuk.

---

## 10. Question Management & 5 Level Reasoning Types

### Alur Pembuatan Soal Guru
1. Guru masuk ke dashboard guru, lalu membuka menu **Classrooms** (atau membuat kelas baru jika belum ada).
2. Di dalam kelas tersebut, guru memilih level yang sudah ada atau menambahkan level baru secara berurutan (Level 1 → Level 5).
3. Di dalam halaman detail level tersebut, guru menambahkan soal (**minimal 3 soal dan maksimal 10 soal** per level):
   - Memilih dari **Soal Bawaan (*Default Questions*)** yang disediakan di database sesuai nomor level terkait.
   - Atau membuat **Soal Mandiri (*Custom Questions*)** langsung di menu level tersebut dengan tampilan Question Editor (3 slot jawaban wajib, 5–7 opsi kartu kalimat, minimal 1 urutan jawaban benar).

### Keterkaitan Level dan Soal
- Penyematan soal ke dalam level dikelola melalui entitas relasi `level_questions` yang mencatat `level_id`, `question_id`, dan urutan pengerjaan `position`.
- Soal bawaan bersifat immutable bagi pengerjaan siswa; jika guru ingin menyesuaikan soal bawaan, sistem membuat salinan custom (*snapshot copy*).

### Spesifikasi 5 Level Tetap (Hardcoded di Database)

| Level | Nama Level & Tipe Penalaran | Ciri & Contoh Soal |
|---|---|---|
| **Level 1** | **Forward Thinking + Problem Numerical Relation** | Rumus di layar searah langsung dengan alur cerita.<br>• *Increase (`15 + 12 = ?`):* Budi memiliki 15 buku tulis → Ibu membelikan Budi 12 buku tulis lagi → Berapa jumlah buku tulis Budi sekarang? (Pengecoh: Budi memberikan 12 buku tulis kepada adik / Berapa selisih buku tulis Budi?)<br>• *Compare (`24 - 16 = ?`):* Rani memiliki 24 stiker bintang → Dina memiliki 16 stiker bintang → Berapa selisih stiker milik Rani dan Dina? (Pengecoh: Dina membeli 16 stiker lagi / Berapa jumlah stiker mereka berdua?) |
| **Level 2** | **Reverse Thinking + Problem Numerical Relation (Tipe Combine/Increase)** | Posisi yang ditanyakan (`?`) berada di tengah persamaan penjumlahan.<br>• *Rumus `15 + ? = 27` (Penambahan):* Di rak kelas ada 15 pensil warna → Ibu guru menambahkan beberapa pensil warna sehingga seluruhnya menjadi 27 buah → Berapa pensil warna yang ditambahkan ibu guru? (Pengecoh: Ibu guru mengambil 15 pensil warna dari rak / Berapa jumlah pensil warna seluruhnya sekarang?) |
| **Level 3** | **Reverse Thinking + Problem Numerical Relation (Tipe Decrease/Compare)** | Posisi yang ditanyakan (`?`) berada di tengah persamaan pengurangan/perbandingan.<br>• *Rumus `25 - ? = 16` (Pengurangan):* Siti membawa 25 permen ke sekolah → Beberapa permen dibagikan kepada temannya sehingga tersisa 16 permen → Berapa banyak permen yang dibagikan Siti? (Pengecoh: Siti membeli lagi 16 permen di kantin / Berapa sisa permen Siti sekarang?) |
| **Level 4** | **Reverse Thinking + Calculation Numerical Relation (Tipe Combine/Increase)** | Menampilkan rumus hitung akhirnya (`27 - 15 = ?`), tetapi siswa harus menyusun cerita bertema penjumlahan/penggabungan (`15 + ? = 27`).<br>• *Rumus `27 - 15 = ?` (Syarat Cerita Penambahan/Penggabungan):* Di perpustakaan kelas ada 15 buku cerita → Setelah ditambah buku baru, jumlahnya menjadi 27 buku cerita → Berapa buku cerita baru yang ditambahkan? (Pengecoh jebakan: Dari 27 buku cerita, sebanyak 15 buku dipinjam siswa.) |
| **Level 5** | **Reverse Thinking + Calculation Numerical Relation (Tipe Decrease/Compare)** | Menampilkan rumus hitung akhirnya (`16 + 9 = ?`), tetapi siswa harus menyusun cerita bertema pengurangan/perbandingan (`? - 9 = 16`).<br>• *Rumus `16 + 9 = ?` (Syarat Cerita Pengurangan/Decrease):* Ani memiliki sejumlah kue di dalam toples → Sebanyak 9 kue dimakan oleh adiknya sehingga tersisa 16 kue → Berapa jumlah kue Ani mula-mula? (Pengecoh jebakan: Ani memiliki 16 kue, lalu Ibu memberinya 9 kue lagi.) |

---

## 11. Hint System

| Aspek | Spesifikasi |
|---|---|
| **Jumlah Petunjuk** | Maksimal 1 petunjuk opsional per soal (teks singkat, disimpan di kolom `hint`). |
| **Kondisi Muncul** | Tombol petunjuk hanya muncul setelah siswa melakukan **minimal satu kali percobaan salah** pada sesi soal tersebut. |
| **Pemicu Tampilan** | Hanya muncul jika siswa menekan tombol petunjuk secara eksplisit (tidak pernah otomatis). |
| **Percobaan Lanjutan** | Setelah terbuka, tombol petunjuk tetap dapat diakses pada percobaan berikutnya untuk soal tersebut. |
| **Dampak Nilai** | Membuka petunjuk **tidak mengurangi poin secara langsung**. |
| **Panduan Konten** | Petunjuk berupa arahan pemahaman konteks kalimat (contoh: *"Perhatikan kata 'lagi' biasanya menunjukkan jumlah bertambah"*), dan tidak boleh langsung membocorkan jawaban. |

---

## 12. Scoring and Progression

### Konsep Perhitungan Skor
Skor dihitung berdasarkan keberhasilan siswa menyelesaikan soal dan jumlah percobaan yang diperlukan:

| Kondisi Keberhasilan | Skor yang Diperoleh |
|---|:---:|
| Berhasil pada percobaan ke-1 | 100 poin |
| Berhasil pada percobaan ke-2 | 80 poin |
| Berhasil pada percobaan ke-3 | 60 poin |
| Berhasil pada percobaan ke-4 atau lebih | 40 poin |
| Jawaban salah | 0 poin |

> *(Catatan: Bobot poin di atas merupakan nilai standar bawaan. Penyesuaian konfigurasi bobot dapat ditinjau lebih lanjut pada Open Decision **OD-002**).*

### Aturan Skor dan Progres
- **Best Score:** Sistem mencatat skor terbaik per soal di `question_progress.best_score`. Replay tidak akan pernah menurunkan skor terbaik yang sudah didapat.
- **Penyelesaian Soal:** Soal dianggap selesai (*completed*) saat dijawab dengan benar untuk pertama kalinya.
- **Penyelesaian Level:** Level dianggap selesai saat semua soal di dalamnya berhasil diselesaikan.
- **Sequential Unlock (Level & Soal):**
  - **Soal:** Di dalam level yang terbuka, soal harus diselesaikan secara berurutan. Soal ke-$(k+1)$ baru terbuka setelah soal ke-$k$ berhasil diselesaikan (`is_completed = true`). Soal yang terkunci menampilkan indikator 🔒 dan tidak dapat dimainkan. Soal yang sudah selesai tetap dapat dimainkan kembali (*replay*).
  - **Level:** Level berikutnya terbuka secara otomatis saat seluruh soal pada level sebelumnya telah selesai dikerjakan. Level yang terkunci menampilkan indikator gembok (🔒) dan tidak dapat dibuka.

---

## 13. Leaderboard

- **Skop Kelas:** Leaderboard hanya berlaku di dalam satu kelas yang sama.
- **Metrik Urutan Peringkat:**
  1. Total skor tertinggi (akumulasi *best score* seluruh soal di kelas).
  2. Jumlah soal yang berhasil diselesaikan (*completed questions*).
  3. Total percobaan lebih sedikit (*total attempts*).
- **Tampilan Siswa:** Menampilkan podium 3 besar dan daftar siswa sekelas. Baris milik siswa yang sedang login diberi penanda visual (*highlight*).
- **Tampilan Guru:** Guru dapat melihat peringkat seluruh siswa di setiap kelasnya dengan opsi filter per level.

---

## 14. Progress Tracking

Sebagai pengganti modul analitik yang kompleks, tracking kemajuan difokuskan pada data esensial:
1. **Bagi Siswa (`/student/progress`):**
   - Menampilkan total skor terkumpul.
   - Jumlah soal dan level yang telah diselesaikan.
   - Status per level: terkunci, sedang dikerjakan, atau selesai.
2. **Bagi Guru (`/teacher/classrooms/[id]/progress`):**
   - Matriks progres siswa: daftar siswa dan status penyelesaian level (belum mulai, sedang dikerjakan, selesai).
   - Total skor masing-masing siswa di kelas tersebut.

---

## 15. Non-Functional Requirements

| ID | Kategori | Kebutuhan |
|---|---|---|
| NFR-001 | Performa | Antarmuka interaksi kartu drag-and-drop berjalan mulus (≥ 50 fps) pada tablet dan desktop. |
| NFR-002 | Responsiveness | Mendukung layar desktop dan tablet (prioritas), serta tetap dapat dibuka secara fungsional di peramban seluler. Target sentuh tombol dan kartu minimal 48 × 48 px. |
| NFR-003 | Keamanan Data | Kunci jawaban (*accepted sequences*) tidak pernah dikirim ke client sebelum proses verifikasi selesai. Validasi input wajib dilakukan di sisi server via Zod. |
| NFR-004 | Keamanan Autentikasi | Service-role key Supabase hanya digunakan di server Route Handlers dan tidak pernah bocor ke client bundle. Password guru dienkripsi oleh Supabase Auth. |
| NFR-005 | Aksesibilitas | Kontras warna teks memenuhi standar keterbacaan (WCAG AA). Disediakan alternatif tap-to-place untuk memudahkan siswa yang kesulitan melakukan drag-and-drop. |
| NFR-006 | Integritas Database | Relasi antar tabel dijamin menggunakan foreign key constraints dengan cascade/restrict yang tepat di PostgreSQL. |
| NFR-007 | Kesederhanaan Kode | Mengutamakan kode yang bersih, mudah dipahami, modular berbasis komponen, dan sesuai dengan batasan scope tugas besar Pemrograman Web. |

---

## 16. Acceptance Criteria

| ID | Skenario | Kriteria Keberhasilan | Referensi FR |
|---|---|---|---|
| AC-001 | Guru Mendaftar & Login | Diberikan email baru dan password valid, guru dapat mendaftar, login, dan diarahkan ke dashboard guru. | FR-001, FR-002 |
| AC-002 | Guru Membuat Kelas | Guru dapat membuat kelas baru dengan nama dan deskripsi opsional; sistem otomatis menghasilkan kode kelas unik 6 karakter. | FR-011, FR-012 |
| AC-003 | Siswa Bergabung Kelas | Siswa memasukkan kode kelas valid dan nama siswa; sistem membuat sesi siswa dan mengarahkan langsung ke dashboard siswa tanpa meminta email/password/PIN. | FR-005, FR-006, FR-007 |
| AC-004 | Kode Kelas Tidak Valid | Siswa memasukkan kode yang salah/tidak ada; sistem menampilkan pesan error ramah tanpa membocorkan data. | FR-005 |
| AC-005 | Siswa Ganti Kelas | Siswa yang sudah berada di kelas A harus keluar kelas terlebih dahulu sebelum dapat bergabung ke kelas B. | FR-009 |
| AC-006 | Pengaturan Level & Soal | Guru dapat menambah level, menyusun urutan level, memilih soal bawaan atau membuat soal custom, dan mempublikasikan level. | FR-018–FR-028 |
| AC-007 | Pengaturan Kartu di Gameplay | Siswa dapat menyusun kartu dengan drag-and-drop maupun tap-to-place; tombol submit baru aktif saat semua slot terisi. | FR-032, FR-034 |
| AC-008 | Submit Jawaban Benar | Siswa mengirim susunan kartu yang cocok dengan salah satu urutan jawaban benar; server mengembalikan status benar, mencatat skor, dan membuka soal berikutnya. | FR-035, FR-036 |
| AC-009 | Submit Jawaban Salah | Siswa mengirim susunan kartu yang salah; server mencatat attempt salah dengan skor 0, susunan kartu tidak hilang, dan tombol petunjuk muncul. | FR-037, FR-040 |
| AC-010 | Akses Petunjuk | Siswa menekan tombol petunjuk setelah salah; modal petunjuk muncul menampilkan teks bantuan tanpa mengurangi nilai. | FR-041, FR-042, FR-043 |
| AC-011 | Unlocking Level Sekuensial | Level 2 terkunci sampai semua soal di Level 1 selesai dijawab dengan benar. Level 2 otomatis terbuka setelah Level 1 selesai. | FR-048, FR-049 |
| AC-012 | Leaderboard Kelas | Siswa dan guru dapat melihat papan peringkat kelas dengan data skor riil; baris siswa yang login disorot. | FR-051–FR-054 |

---

## 17. MVP Scope

### Termasuk dalam Ruang Lingkup (In-Scope)
1. **Teacher System:** Registrasi & Login guru via Supabase Auth, manajemen kelas, pembuatan kode kelas, manajemen level (sekuensial), penambahan soal bawaan, pembuatan soal custom via editor, preview soal, monitoring progres siswa, dan leaderboard kelas.
2. **Student System:** Bergabung kelas via kode kelas + nama, dashboard siswa (tanpa sidebar), pemilihan level, gameplay kartu MONSAKUN (drag-and-drop & tap-to-place), umpan balik jawaban, sistem petunjuk 1-step, halaman hasil pengerjaan, progres pribadi, dan leaderboard kelas.
3. **Core Tech Stack:** Next.js App Router, Tailwind CSS, shadcn/ui, Supabase PostgreSQL, REST API Route Handlers, dnd-kit.

### Dihapus dari Ruang Lingkup (Out-of-Scope)
- Role Admin dan panel administrasi platform.
- Sistem persetujuan guru (*teacher approval*).
- Bank soal global dengan workflow review admin.
- Dashboard analitik guru yang kompleks dengan chart lanjutan.
- Autentikasi siswa berbasis email, password, atau PIN rumit.
- Siswa tergabung dalam banyak kelas sekaligus (*multi-classroom membership*).
- Sistem notifikasi kompleks, messaging antar pengguna, dan background cron jobs yang tidak esensial.
- Fitur LMS umum (penugasan dengan deadline kaku, buku nilai rapor, absensi).

---

## 18. Future Considerations

Hal-hal berikut bersifat opsional untuk pengembangan di masa depan setelah tugas besar selesai:
- Sistem lencana / badge pencapaian (*achievements*).
- Impor soal secara massal melalui file CSV/Excel.
- Mode suara baca teks kartu (*audio narration*) untuk siswa yang masih belajar membaca lancar.
- Export rekap nilai kelas dalam format PDF atau Excel bagi guru.

---

## 19. Open Decisions Register

| ID | Topik | Pertanyaan / Masalah Terbuka | Rekomendasi Sementara dalam Dokumen | Dampak Teknis |
|---|---|---|---|---|
| **OD-001** | **Sesi Siswa Lintas Perangkat** | Siswa bergabung tanpa akun password/email. Jika siswa berpindah perangkat komputer atau membersihkan cookie browser, bagaimana cara memulihkan sesinya? | Sesi disimpan di cookie aman per perangkat. Jika berganti perangkat di kelas, siswa dapat memasukkan kode kelas dan nama yang sama, lalu server mencocokkan identitas siswa di kelas tersebut. Alternatif kode pemulihan sederhana dapat dipertimbangkan jika diperlukan. | Endpoint join & tabel `students` |
| **OD-002** | **Konfigurasi Bobot Skor** | Apakah bobot skor percobaan 100/80/60/40 bersifat tetap atau dapat diubah oleh guru per level? | Menggunakan bobot standar tetap (100, 80, 60, 40) untuk menyederhanakan implementasi tugas besar tanpa konfigurasi tambahan di database. | Logika scoring di Route Handler |
| **OD-003** | **Duplikasi Nama Siswa di Kelas** | Bagaimana jika dua siswa memiliki nama depan yang sama di satu kelas (contoh: dua anak bernama "Budi")? | Sistem menyarankan penambahan nama belakang/inisial jika nama sudah terdaftar di kelas aktif yang sama (misal: "Budi A" dan "Budi B"). | Validasi di endpoint `/api/student/join` |

---

## 20. Traceability Matrix

| Area Fitur | Kebutuhan Fungsional | Halaman Desain (`design.md`) | Tabel Database (`database-schema.md`) | Alur Pengguna (`user-flow.md`) |
|---|---|---|---|---|
| **Teacher Auth** | FR-001–FR-004 | Teacher Login (`/login`) | `teachers` (Supabase Auth) | UF-02, UF-03 |
| **Classroom** | FR-011–FR-017 | Classroom Management (`/teacher/classrooms`), Detail (`/teacher/classrooms/[id]`) | `classrooms` | UF-11, UF-12 |
| **Student Join** | FR-005–FR-010 | Join Classroom (`/join`), Student Dashboard | `students` | UF-04 |
| **Level System** | FR-018–FR-022 | Level Management (1–5), Level Selection (`/student/levels`) | `level_templates`, `levels` | UF-13, UF-17, UF-21 |
| **Question System** | FR-023–FR-029 | Level Detail Question List, Question Editor, Default Questions, Preview | `questions`, `question_cards`, `question_answer_sequences`, `level_questions` | UF-14, UF-15, UF-16 |
| **Gameplay & Engine** | FR-030–FR-039 | MONSAKUN Gameplay (`/student/play/[levelQuestionId]`), Result | `attempts`, `question_progress` | UF-22, UF-23, UF-24 |
| **Hint System** | FR-040–FR-043 | Hint Popup (dialog overlay) | `questions.hint` | UF-23 |
| **Progression** | FR-044–FR-050 | Student Progress (`/student/progress`), Level Selection | `question_progress`, `level_progress` | UF-21, UF-24, UF-25 |
| **Leaderboard** | FR-051–FR-054 | Student Leaderboard, Teacher Leaderboard | view / query `classroom_leaderboard` | UF-19, UF-25 |
| **Progress View** | FR-016, FR-050 | Student Management, Teacher Progress Tab | `question_progress`, `level_progress` | UF-18, UF-25 |
