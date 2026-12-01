# F04 — Sequential Level Management (Levels 1–5)

**Branch:** `feature/f04-level-management`  
**PIC:** Anggota B (R Mohammad Fikry M S)  
**Status:** Selesai & Terverifikasi (`npm run lint`, `npm run build`)

---

## 1. Ringkasan Fitur

Fitur **F04** membangun manajemen **5 level tetap penalaran matematika MONSAKUN (Level 1–5)** di dalam setiap kelas guru, meliputi **penambahan level secara berurutan** dari `level_templates`, **halaman daftar & detail level** beserta tipe penalaran dan daftar soal terpasang, **Publish & Draft Guard** (wajib 3–10 soal valid), serta **Safe Delete / Archive** (hapus permanen hanya untuk level paling akhir yang belum memiliki `attempts` siswa).

### Daftar File yang Dibuat / Diperbarui

| Layer | File | Fungsi |
|---|---|---|
| **Frontend Page** | `src/app/teacher/classrooms/[id]/levels/page.tsx` | Tab **Level & Soal** (`/teacher/classrooms/[id]/levels`) menampilkan daftar level kelas & modal tambah level berurutan |
| **Frontend Page** | `src/app/teacher/classrooms/[id]/levels/[levelId]/page.tsx` | Halaman Detail Level (`/teacher/classrooms/[id]/levels/[levelId]`) menampilkan banner tipe penalaran, statistik kuota/publikasi/percobaan, & daftar soal terpasang |
| **UI Component** | `src/components/classroom/level-list.tsx` | Daftar kartu level pada tab *Level & Soal*, info banner, empty state, indikator kuota `x/10` + progress bar, & navigasi ke detail level |
| **UI Component** | `src/components/classroom/add-next-level-modal.tsx` | Modal pilih Level 1–5 dari `level_templates` dengan penguncian urutan sekuensial (*Sudah Ada*, *Tambahkan*, *Tambah Level N-1 Dulu*) |
| **UI Component** | `src/components/classroom/level-reasoning-banner.tsx` | Banner tipe penalaran level (nomor level, status, badge `3 Slot Kartu`, label kesulitan, deskripsi, & contoh rumus) |
| **UI Component** | `src/components/classroom/publish-level-button.tsx` | Kontrol status `Draft ↔ Published` (dengan guard 3–10 soal), `Arsipkan / Aktifkan`, dan `Hapus` aman dengan modal konfirmasi |
| **Backend API** | `src/app/api/teacher/level-templates/route.ts` | `GET /api/teacher/level-templates` — mengambil 5 definisi tetap Level 1–5 dari tabel `level_templates` |
| **Backend API** | `src/app/api/teacher/classrooms/[id]/levels/route.ts` | `GET\|POST /api/teacher/classrooms/[id]/levels` — membaca daftar level kelas & menambah level baru secara berurutan (1–5) |
| **Backend API** | `src/app/api/teacher/levels/[levelId]/route.ts` | `GET\|PATCH\|DELETE /api/teacher/levels/[levelId]` — detail level, validasi publish 3–10 soal, arsip/aktif, & safe delete |
| **Validasi & Konstanta** | `src/lib/validations/level.ts` | `createLevelSchema`, `updateLevelSchema`, konstanta `MIN_QUESTIONS_PER_LEVEL` (3), `MAX_QUESTIONS_PER_LEVEL` (10), `REQUIRED_SLOTS` (3), contoh rumus & tingkat kesulitan |

---

## 2. Alur Sistem (User & System Flow)

### A. Penambahan Level Berurutan (`/teacher/classrooms/[id]/levels`)
1. Guru membuka tab **Level & Soal** pada Detail Kelas.
2. Klik **+ Tambah Level Baru** (atau **Tambah Level Pertama** jika masih kosong) untuk membuka `AddNextLevelModal`.
3. Modal menampilkan ke-5 template dari `level_templates`. Hanya level berikutnya (`maxLevel + 1`) yang tombol **Tambahkan**-nya aktif; level yang sudah ada berstatus *Sudah Ada*, sedangkan level setelahnya terkunci (*Tambah Level N-1 Dulu*).
4. Saat dikonfirmasi, `POST /api/teacher/classrooms/[id]/levels` memvalidasi urutan di server, menyalin `title` dan `description` dari `level_templates`, lalu menyimpan level baru dengan status awal `draft`.

### B. Detail Level (`/teacher/classrooms/[id]/levels/[levelId]`)
1. Guru mengklik judul level atau tombol **Detail & Soal →** pada salah satu kartu level.
2. Halaman menampilkan `LevelReasoningBanner`, 3 kartu ringkasan (**Kuota Soal Terpasang**, **Kesiapan Publikasi**, **Riwayat Percobaan Siswa**), serta daftar soal terpasang (`level_questions`) secara berurutan (1–10).

### C. Publish Guard, Arsip, & Safe Delete
1. **Publish (`draft → published`):** Tombol *Draft* nonaktif di UI jika jumlah soal `< 3`, dan `PATCH /api/teacher/levels/[levelId]` menolak publikasi (`400 Bad Request`) apabila jumlah soal di `level_questions` `< 3` atau `> 10`.
2. **Arsipkan (`archived`):** Guru dapat mengarsipkan level kapan saja atau mengembalikannya ke `draft`.
3. **Hapus Permanen (`DELETE`):** Hanya diizinkan jika level merupakan **level paling akhir** di kelas tersebut (`position === maxPosition`) dan **belum memiliki `attempts` siswa**. Jika syarat tidak terpenuhi, API mengembalikan `409 Conflict` dengan saran menggunakan *Arsipkan*.

---

## 3. Tampilan / UI

- **Konsisten dengan Prototype & F03:** Menggunakan `TeacherSidebarLayout`, `ClassroomDetailHeader`, palet warna MONSAKUN (`#A51BB4`, `#6827C7`, `#19B98C`, `#FFC928`, `#F45B5B`, `#F7F5FC`), font **Fredoka** (`font-sans`) untuk heading/badge, **Inter** (`font-inter`) untuk body, dan **Geist Mono** (`font-mono`) untuk rumus & kuota soal.
- **Indikator Kuota & Guard:** Progress bar kuota soal (`x/10`) berubah warna otomatis (kuning saat `< 3`, hijau saat `3–9`, merah/coral saat `10/10`), disertai pesan peringatan jumlah minimal soal yang masih dibutuhkan.
- **Skeleton Loading:** Kedua halaman dibungkus `<Suspense fallback={<TeacherPageSkeleton variant="detail" />}>`.

---

## 4. API Endpoints & Logic Backend

| Endpoint | Method | Deskripsi |
|---|---|---|
| `/api/teacher/level-templates` | `GET` | Mengambil 5 definisi tetap Level 1–5 urut `level_number ASC` |
| `/api/teacher/classrooms/[id]/levels` | `GET`, `POST` | List level kelas + `question_count` & `nextAllowedLevelNumber`; buat level baru dengan validasi sekuensial `1 → 5` |
| `/api/teacher/levels/[levelId]` | `GET`, `PATCH`, `DELETE` | Detail level + daftar `level_questions` & metadata (`canPublish`, `isLastLevel`, `attemptCount`, `canDelete`); update status/konten dengan publish guard `3–10` soal; safe delete dengan guard level terakhir & `attemptCount === 0` |

---

## 5. Logic Frontend & Compatibility

- **Next.js 16 Cache Components:** Seluruh halaman dinamis (`/levels` dan `/levels/[levelId]`) meneruskan `params` ke komponen server di dalam `<Suspense>` dan memanggil `getAuthenticatedTeacher()` (yang menjalankan `await connection()`) sebelum membaca data Supabase.
- **Pengecekan `attempts`:** Menggunakan `createAdminClient()` setelah validasi kepemilikan `classroom.teacher_id === user.id` untuk menghitung jumlah percobaan siswa secara akurat sebagai dasar guard *Safe Delete*.
- **Validasi Input:** Menggunakan `createLevelSchema` dan `updateLevelSchema` (`zod`) pada Route Handlers.
