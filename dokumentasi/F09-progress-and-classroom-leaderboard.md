# F09 — Progress Tracking & Classroom Leaderboard

**Branch:** `feature/f09-progress-leaderboard`  
**PIC:** Anggota C (Muhammad Zidan)  
**Status:** Selesai & Terverifikasi (`npx tsc --noEmit`, `npm run lint`, `npm run build`)

---

## 1. Ringkasan Fitur

Fitur **F09** membangun pemantauan progres belajar dan papan skor (*leaderboard*) berbasis kelas untuk kedua peran: **Siswa** (`/student/progress`, `/student/leaderboard`) dan **Guru** (tab **Progres** dan **Papan Skor** pada Detail Kelas `/teacher/classrooms/[id]/progress` serta `/teacher/classrooms/[id]/leaderboard`). Seluruh data progres dan peringkat dihitung dari basis data aktual (`question_progress`, `level_progress`, `attempts`, dan SQL view `classroom_leaderboard`). Selain itu, ditambahkan popup **Panduan Level (Level 1–5)** pada halaman permainan siswa, sistem **audio siswa (BGM & 10 variasi SFX konsisten)**, perbaikan tampilan responsif mobile pada dashboard siswa, dan perbaikan *hydration mismatch* `@dnd-kit/core`.

### Daftar File yang Dibuat / Diperbarui

| Layer | File | Fungsi |
|---|---|---|
| **Server Helper** | `src/lib/progress-leaderboard.ts` | Helper server-only `getStudentProgressDetail()`, `getClassroomLeaderboard()`, & `getTeacherClassroomProgress()` |
| **Backend API** | `src/app/api/student/progress/route.ts` | `GET /api/student/progress` — ringkasan poin, level selesai, progres per level, & riwayat pengerjaan siswa aktif |
| **Backend API** | `src/app/api/student/leaderboard/route.ts` | `GET /api/student/leaderboard` — peringkat kelas siswa dari view `classroom_leaderboard` khusus `classroom_id` siswa aktif |
| **Backend API** | `src/app/api/teacher/classrooms/[id]/progress/route.ts` | `GET /api/teacher/classrooms/[id]/progress` — matriks progres siswa × level `published` & riwayat percobaan siswa untuk guru pemilik kelas |
| **Backend API** | `src/app/api/teacher/classrooms/[id]/leaderboard/route.ts` | `GET /api/teacher/classrooms/[id]/leaderboard` — daftar peringkat lengkap siswa di kelas dari view `classroom_leaderboard` |
| **Frontend Page** | `src/app/student/progress/page.tsx` | Halaman **Progresku** (`/student/progress`): 3 kartu ringkasan, kemajuan tiap level + status soal, & riwayat main |
| **Frontend Page** | `src/app/student/leaderboard/page.tsx` | Halaman **Papan Skor Kelas** (`/student/leaderboard`): podium datar Top 3 & daftar peringkat kelas siswa |
| **Frontend Page** | `src/app/teacher/classrooms/[id]/progress/page.tsx` | Tab **Progres** pada Detail Kelas Guru menampilkan matriks progres siswa × level & modal detail riwayat |
| **Frontend Page** | `src/app/teacher/classrooms/[id]/leaderboard/page.tsx` | Tab **Papan Skor** pada Detail Kelas Guru menampilkan tabel peringkat lengkap & aturan *tie-breaker* |
| **UI Component** | `src/components/student/attempt-history-list.tsx` | Daftar riwayat percobaan siswa (*reverse-chronological*) dengan paginasi *Lihat lebih banyak*, tautan **Hasil**, & **Main Lagi** |
| **UI Component** | `src/components/student/leaderboard-podium.tsx` | Podium Top 3 datar (juara #2, #1, #3), daftar peringkat kelas dengan sorotan baris **Kamu**, & ringkasan posisi tersemat |
| **UI Component** | `src/components/classroom/student-progress-matrix.tsx` | Tabel matriks progres siswa × level (pencarian nama, urutkan poin/nama) & modal detail progres + riwayat percobaan per siswa |
| **UI Component** | `src/components/classroom/leaderboard-table.tsx` | Tabel peringkat kelas untuk guru (`Peringkat`, `Nama Siswa`, `Total Poin`, `Soal Selesai`, `Total Percobaan`, `Selesai Terakhir`) |
| **UI Component** | `src/components/gameplay/level-guide-modal.tsx` | Modal **Panduan Level (1–5)** berisi contoh soal + 3 slot jawaban benar terisi, kartu pengecoh, & penjelasan logika level |
| **UI Component** | `src/components/gameplay/gameplay-board.tsx` | Integrasi popup `LevelGuideModal` (muncul otomatis 1× per level via `localStorage`), tombol **Panduan Level**, efek suara gameplay, & `id` deterministik `useId()` pada `DndContext` |
| **Audio Utility** | `src/lib/student-sound.ts` | Helper audio `playSound()`, `isSoundMuted()`, & `setSoundMuted()` (`localStorage` key `monsakun_student_sound_muted`) dengan 10 efek suara (`click`, `select`, `back`, `card-place`, `card-remove`, `locked`, `hint`, `wrong`, `correct`, `level-up`) |
| **UI Component** | `src/components/student/student-sound-control.tsx` | Kontrol musik latar (`/sounds/bgm.mp3`, `BGM_VOLUME = 0.025`) dan tombol Mute/Unmute pada header siswa |
| **UI Component** | `src/components/common/sound-link.tsx` | Pembungkus `Link` client agar halaman Server Component (Landing Page, `play`, `results`) tetap memutar SFX klik/kembali |
| **UI Update** | `src/components/student/student-menu-grid.tsx`, `src/components/student/continue-playing-strip.tsx` | Penyesuaian responsif mobile (`whitespace-nowrap` tombol **Lihat Level**, judul level `break-words` tanpa terpotong `...`) & integrasi `playSound("click")` |
| **Audio Assets** | `public/sounds/*.mp3` | `11` berkas `.mp3` aktif: `bgm.mp3`, `click.mp3`, `select.mp3`, `back.mp3`, `card-place.mp3`, `card-remove.mp3`, `locked.mp3`, `hint.mp3`, `wrong.mp3`, `correct.mp3`, `level-up.mp3` |

---

## 2. Alur Sistem (User & System Flow)

### A. Progres Siswa (`/student/progress`)
1. Server memvalidasi `getStudentSession()`, lalu memuat `getStudentProgressDetail(session.id, session.classroomId)`.
2. Menampilkan 3 kartu ringkasan (**Total Poin**, **Soal Selesai**, **Level Selesai**), daftar **Kemajuan Setiap Level** (progress bar `done/total` + deretan tombol status nomor soal yang dapat diklik untuk langsung bermain), dan **Riwayat Mainku** (`AttemptHistoryList`) yang dapat dimuat bertahap (`10` item per klik *Lihat lebih banyak*).

### B. Papan Skor Kelas Siswa (`/student/leaderboard`)
1. Server memuat `getClassroomLeaderboard(session.classroomId)` dari SQL view `classroom_leaderboard`.
2. Siswa hanya dapat melihat peringkat kelasnya sendiri.
3. Menampilkan podium datar **Top 3** (`#2`, `#1` dengan ikon `Trophy`, `#3`) dan daftar peringkat penuh di bawahnya, dengan baris siswa aktif disorot kuning (`bg-tint-yellow border-brand-yellow`) beserta badge **Kamu**.

### C. Tab Progres & Papan Skor Guru (`/teacher/classrooms/[id]/progress` & `/leaderboard`)
1. Server memvalidasi `getAuthenticatedTeacher()` dan memastikan `classroom.teacher_id === user.id` (`404` jika bukan kelas milik guru tersebut).
2. **Tab Progres:** Menampilkan matriks **Siswa × Level Published** dengan progress bar ringkas `done/total`, kolom pencarian nama, pengurutan (*Poin Tertinggi* / *Nama A–Z*), dan tombol **Riwayat** untuk membuka modal detail progres & 25 percobaan terbaru siswa tersebut.
3. **Tab Papan Skor:** Menampilkan tabel peringkat kelas lengkap beserta catatan aturan *tie-breaker* di bawah tabel.

### D. Popup Panduan Level (Level 1–5)
1. Saat siswa pertama kali membuka soal di suatu level, `GameplayBoard` memeriksa `localStorage` (`monsakun_level_guide_seen_<levelId>`) dan otomatis membuka `LevelGuideModal`.
2. Setelah siswa menekan **Siap, Mulai Main!**, **✕**, `Esc`, atau area luar modal, status terbaca disimpan ke `localStorage` sehingga popup tidak muncul berulang saat berpindah antar-soal di level yang sama.
3. Siswa tetap dapat membuka kembali panduan kapan saja melalui tombol **Panduan Level** di baris status atas halaman permainan.

### E. Sistem Audio Siswa (BGM & SFX)
1. `StudentSoundControl` memutar musik latar `/sounds/bgm.mp3` secara berulang pada volume latar lembut (`BGM_VOLUME = 0.025`) setelah interaksi pengguna pertama, dan dapat dimatikan/dinyalakan lewat tombol audio di header (`localStorage`).
2. `playSound()` di `src/lib/student-sound.ts` melakukan caching `HTMLAudioElement` dan mengelompokkan bunyi secara konsisten sesuai fungsi aksi:
   - `click.mp3`: tombol aksi utama & dashboard (Landing Page, `Mulai Main!`, menu dashboard, `Pilih Soal`, nomor soal `1–10`, `Siap, Mulai Main!`, `Soal Berikutnya`).
   - `select.mp3`: tombol pemilih/panel sekunder (navigasi sekunder, `Profil`, `Panduan Level`, `Coba Lagi`, detail hasil, toggle audio).
   - `back.mp3`: seluruh tombol kembali/tutup (`StudentBackButton`, ikon `Home`, `Kembali ke Level`, `Beranda`, `Kembali ke Halaman Utama`, `Ganti kode kelas`, `Tutup Soal`, `Batal`, dan tombol tutup/backdrop modal).
   - Gameplay: `card-place.mp3`, `card-remove.mp3`, `locked.mp3`, `hint.mp3` (tombol **Petunjuk**), `wrong.mp3`, `correct.mp3`, dan `level-up.mp3` (saat level selesai atau level baru terbuka).

---

## 3. Tampilan / UI

- **Antarmuka Siswa:** Mengikuti `StudentProgress.jsx` dan `StudentLeaderboard.jsx` di dalam `StudentShellLayout` (kanvas ungu, kartu putih `rounded-[24px]`/`rounded-[32px]`, stiker `ButterflySticker`, `DuckSticker`, `BunnySticker`, `MoonSticker`, serta angka `tabular-nums`).
- **Popup Panduan Level (`LevelGuideModal`):** Header pita ungu datar `#A51BB4` dengan stiker level (`Star`, `Plus`, `Minus`, `Lightbulb`, `Trophy`), badge **PANDUAN LEVEL X** + subjudul tanpa kotak angka duplikat, pratinjau papan main berisi rumus contoh + 3 kotak **JAWABANMU (CONTOH BENAR)** hijau terisi + sisa pengecoh **KARTU CERITA**, kotak kuning **Mengapa jawabannya seperti ini?**, dan tombol kuning **Siap, Mulai Main!**.
- **Antarmuka Guru:** Mengikuti `ClassroomDetail.jsx` (Tab 4 & Tab 5) di dalam `TeacherSidebarLayout` + `ClassroomDetailHeader`, menggunakan font **Inter** untuk tabel padat, progress bar ringkas, badge peringkat `#1/#2/#3`, dan *empty state* dengan kode kelas.

---

## 4. API Endpoints & Logic Backend

| Endpoint | Method | Deskripsi |
|---|---|---|
| `/api/student/progress` | `GET` | Mengembalikan `summary`, daftar `levels` + status soal, dan `history` percobaan siswa aktif |
| `/api/student/leaderboard` | `GET` | Mengembalikan `entries` dari view `classroom_leaderboard` khusus kelas siswa aktif + `currentStudentId` |
| `/api/teacher/classrooms/[id]/progress` | `GET` | Mengembalikan daftar `levels` (`published`) dan matriks `students` + `recentAttempts` untuk guru pemilik kelas |
| `/api/teacher/classrooms/[id]/leaderboard` | `GET` | Mengembalikan daftar `entries` peringkat kelas dari view `classroom_leaderboard` untuk guru pemilik kelas |

- **Aturan Pemeringkatan (`classroom_leaderboard` View):** Diurutkan berdasarkan `total_score DESC` → `completed_questions DESC` → `total_attempts ASC` → `last_completed_at ASC NULLS LAST`. Siswa dengan nilai identik berbagi nomor `rank` yang sama.

---

## 5. Logic Frontend & Compatibility

- **Next.js 16 Cache Components & Hydration:** Keempat halaman dinamis (`/student/progress`, `/student/leaderboard`, `/teacher/classrooms/[id]/progress`, `/teacher/classrooms/[id]/leaderboard`) membungkus pembacaan sesi/database di dalam `<Suspense>` agar kompatibel dengan *Partial Prerendering* (`◐`). Pada `GameplayBoard`, `<DndContext>` diberi `id` deterministik dari `useId()` agar atribut `aria-describedby` dari `@dnd-kit/core` identik antara server (SSR) dan client.
- **Portal Modal:** Modal detail riwayat siswa pada `StudentProgressMatrix` dan modal panduan pada `LevelGuideModal` dirender menggunakan `createPortal(..., document.body)` agar terbebas dari *stacking context* tabel/header.
