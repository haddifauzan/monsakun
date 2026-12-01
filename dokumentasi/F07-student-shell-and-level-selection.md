# F07 — Student Shell, Dashboard & Level Selection

**Branch:** `feature/f07-student-dashboard`  
**PIC:** Anggota C (Muhammad Zidan)  
**Status:** Selesai & Terverifikasi (`npx tsc --noEmit`, `npm run lint`, `npm run build`)

---

## 1. Ringkasan Fitur

Fitur **F07** membangun antarmuka utama dan pengalaman navigasi belajar untuk siswa pada rute `/student/*`, meliputi **Student Shell** bernuansa ungu tanpa sidebar, **Student Dashboard** sebagai pusat navigasi (strip **Lanjut Main**, panel **2×2 Menu Tiles**, dan **Ringkasan Progres**), serta halaman **Pilih Level (`/student/levels`)** dengan jalur level 1–5 (`published`) dan grid soal `1..N` yang terbuka secara sekuensial.

### Daftar File yang Dibuat / Diperbarui

| Layer | File | Fungsi |
|---|---|---|
| **Frontend Layout** | `src/app/student/layout.tsx` | Layout server `/student/*` dengan `<Suspense>`, validasi sesi siswa, & pembacaan skor/soal selesai dari `question_progress` |
| **Frontend Page** | `src/app/student/dashboard/page.tsx` | Halaman Beranda Siswa (`/student/dashboard`): sapaan kelas, strip *Lanjut Main*, panel menu 2×2, & 3 *stat chips* |
| **Frontend Page** | `src/app/student/levels/page.tsx` | Halaman Pilih Level (`/student/levels`) menampilkan jalur level `published` berurutan dan grid soal per level |
| **UI Component** | `src/components/student/student-shell-layout.tsx` | Kerangka Student UI tanpa sidebar (*sticky header* logo `MONSAKUN`, tombol `Home` di halaman dalam, & pemicu modal profil) |
| **UI Component** | `src/components/student/student-back-button.tsx` | Tombol kembali bulat putih (`← Kembali`) untuk halaman dalam siswa |
| **UI Component** | `src/components/student/continue-playing-strip.tsx` | Strip **Lanjut Main** berlabel kuning dengan info level/soal berikutnya, progress bar, & tombol CTA |
| **UI Component** | `src/components/student/student-menu-grid.tsx` | Panel putih **2×2 Menu Tiles** (**Main**, **Level**, **Progresku**, **Papan Skor**) beserta *disabled state* jika belum ada level |
| **UI Component** | `src/components/student/level-path-card.tsx` | Daftar kartu level (`Selesai`, `Terbuka`, `Terkunci`), *auto-expand* level aktif, animasi *wiggle*, toast, & *empty state* |
| **UI Component** | `src/components/student/question-number-grid.tsx` | Grid nomor soal `1..N` di dalam level dengan status sekuensial (`Selesai`, `Pernah dicoba`, `Terbuka`, `Terkunci`) & ekspresi rumus |
| **UI Component** | `src/components/student/student-profile-modal.tsx` | Penyesuaian tombol pemicu gaya prototype & render dialog modal **Profilku** via `createPortal(..., document.body)` agar tidak terpotong `backdrop-blur-sm` header |
| **UI Component** | `src/components/common/math-bg-texture.tsx` | Pola SVG geometris matematika tipis (`□`, `○`, `+`) sebagai tekstur latar belakang halaman siswa |
| **UI Component** | `src/components/common/kawaii-stickers.tsx` | Penambahan 3 stiker datar 2D sesuai prototype: `ButterflySticker`, `DuckSticker`, & `MoonSticker` |
| **Server Helper** | `src/lib/student-progress.ts` | Helper server-only `getStudentProgressSnapshot()` untuk menghitung total skor & status *sequential unlock* level serta soal |
| **Backend API** | `src/app/api/student/dashboard/route.ts` | `GET /api/student/dashboard` — ringkasan poin, level aktif, & target soal berikutnya untuk siswa aktif |
| **Backend API** | `src/app/api/student/levels/route.ts` | `GET /api/student/levels` — daftar level `published` dan soal di dalamnya lengkap dengan status buka/kunci sekuensial |
| **Styling** | `src/app/globals.css` | Penambahan token warna *ink/tint* AA-safe, `.student-shell-bg`, `.student-btn`, bayangan stiker, serta animasi `wiggle` & `pop-in` |

---

## 2. Alur Sistem (User & System Flow)

### A. Student Shell & Proteksi Akses (`/student/*`)
1. `StudentLayout` (`src/app/student/layout.tsx`) membungkus validasi `getStudentSession()` di dalam `<Suspense>` (mendukung Next.js `cacheComponents: true`). Jika sesi tidak valid, siswa diarahkan ke `/join`.
2. Seluruh halaman siswa berada di dalam `StudentShellLayout` tanpa sidebar, menampilkan *sticky header* dengan logo **MONSAKUN**, tombol bulat **Home** (khusus di luar `/student/dashboard`), dan tombol **Profilku**.
3. Dialog modal **Profilku** dirender melalui `createPortal(..., document.body)` sehingga tetap berada di tengah layar penuh meskipun `<header>` memakai `backdrop-blur-sm`.

### B. Alur Student Dashboard (`/student/dashboard`)
1. Server memanggil `getStudentProgressSnapshot(session.id, session.classroomId)` untuk membaca `levels` (`status = 'published'`), `level_questions`, `level_progress`, dan `question_progress`.
2. Jika terdapat level `published`:
   - Strip **Lanjut Main** menampilkan level aktif, nomor soal berikutnya yang belum selesai, progress bar level (`done/total`), dan tombol **Mulai Main!** / **Lanjut** ke `/student/play/[levelQuestionId]` (atau **Lihat Progres** jika semua level sudah selesai).
   - Tile **Main** aktif menuju soal berikutnya tersebut; tile **Level** ke `/student/levels`; **Progresku** ke `/student/progress`; dan **Papan Skor** ke `/student/leaderboard`.
3. Jika guru belum mem-publish level: strip *Lanjut Main* disembunyikan, dan tile **Main** menampilkan status nonaktif *"Guru belum membuka level"* dengan `MoonSticker`.

### C. Alur Pilih Level & Grid Soal Sekuensial (`/student/levels`)
1. Menampilkan daftar level `published` urut `position` (`1..5`).
2. **Aturan *Sequential Unlock* Level:** Level pertama selalu terbuka; level ke-$N$ hanya terbuka setelah seluruh soal pada level ke-$(N-1)$ berstatus `is_completed = true` (atau tercatat pada `level_progress`).
3. Level berstatus `Terbuka` otomatis dibuka (*auto-expand*) menampilkan `QuestionNumberGrid`.
4. **Aturan *Sequential Unlock* Soal:** Soal ke-1 pada level terbuka/selesai selalu terbuka; Soal ke-$k$ terbuka hanya jika Soal ke-$(k-1)$ sudah `is_completed = true`.
5. Mengklik level atau soal yang berstatus `Terkunci` memicu animasi getar (*wiggle*) dan *toast* pengingat di bagian bawah layar (*"Selesaikan Level X dulu ya!"* / *"Selesaikan Soal X terlebih dahulu ya!"*).

---

## 3. Tampilan / UI

- **Kanvas & Tipografi:** Latar gradasi ungu `.student-shell-bg` (`#A51BB4` → `#6827C7`) dilapisi `MathBgTexture`, dipadukan panel putih `rounded-[24px]`/`rounded-[32px]`, tombol pil berbayangan `.student-btn`, serta font **Fredoka** dan angka `tabular-nums`.
- **Stiker Kawaii 2D:** `CloudSticker`, `StarSticker`, `FlowerSticker` pada welcome header dashboard; `Star`, `Pencil`, `Butterfly`, dan `Duck` pada piringan warna 2×2 menu tiles; `RainbowSticker` pada header Pilih Level; serta `MoonSticker` untuk *empty state* belum ada level.
- **Responsivitas:** Panel menu `2×2` otomatis menjadi `1 kolom` pada layar kecil, tombol sentuh memenuhi tinggi minimal ramah anak (`h-12` / `h-14`), dan animasi mengikuti `prefers-reduced-motion`.

---

## 4. API Endpoints & Logic Backend

| Endpoint | Method | Deskripsi |
|---|---|---|
| `/api/student/dashboard` | `GET` | Mengembalikan info siswa, info kelas, `summary` (`totalScore`, `completedQuestions`, `completedLevels`, `publishedLevelsCount`, `activeLevelNumber`, `allCompleted`), dan `continueTarget` |
| `/api/student/levels` | `GET` | Mengembalikan info kelas, daftar `levels` (`published`) beserta array `questions` berisi status sekuensial (`completed`, `attempted`, `unlocked`, `locked`), dan `summary` |

- **Keamanan & Isolasi Data:** Kedua endpoint dan server helper memvalidasi `getStudentSession()` serta membaca database via `createAdminClient()` khusus untuk `classroom_id` milik siswa aktif. Payload **tidak pernah** mengirimkan `question_answer_sequences`, `hint`, maupun `operationExpression` untuk soal yang masih berstatus `locked`.

---

## 5. Logic Frontend & Compatibility

- **Next.js 16 Cache Components:** Halaman dinamis `/student/dashboard` dan `/student/levels` serta `StudentLayout` membungkus pemanggilan sesi/database (`await connection()`) di dalam `<Suspense fallback={...}>` sehingga mendukung *Partial Prerendering* (`◐`).
- **Portal Modal & Cleanup Timer:** `StudentProfileModal` memakai `createPortal` ke `document.body`, sedangkan `StudentLevelPathList` membersihkan timer animasi *wiggle* dan *toast* saat unmount untuk mencegah kebocoran state.
