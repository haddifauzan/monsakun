# F08 — MONSAKUN Gameplay, Server Validation & Hint System

**Branch:** `feature/f08-gameplay-engine`  
**PIC:** Anggota C (Muhammad Zidan)  
**Status:** Selesai & Terverifikasi (`npx tsc --noEmit`, `npm run lint`, `npm run build`)

---

## 1. Ringkasan Fitur

Fitur **F08** membangun inti permainan edukasi **MONSAKUN** untuk siswa, meliputi papan permainan interaktif berbasis **drag-and-drop (`@dnd-kit`) dan *tap-to-place***, **validasi urutan jawaban di server** terhadap seluruh alternatif `question_answer_sequences`, **sistem skor bertingkat (`100 / 80 / 60 / 40`)**, *sequential unlock* soal maupun level berikutnya, **Hint System** (*lazy-fetch* setelah minimal `1×` percobaan salah), serta halaman **Detail Hasil Pengerjaan (`/student/results/[attemptId]`)**.

### Daftar File yang Dibuat / Diperbarui

| Layer | File | Fungsi |
|---|---|---|
| **Frontend Page** | `src/app/student/play/[levelQuestionId]/page.tsx` | Halaman Gameplay (`/student/play/[levelQuestionId]`) dengan `<Suspense>`, proteksi soal/level terkunci, & `GameplayBoard` |
| **Frontend Page** | `src/app/student/results/[attemptId]/page.tsx` | Halaman Hasil Pengerjaan (`/student/results/[attemptId]`) menampilkan skor dan susunan kalimat cerita siswa secara *read-only* |
| **UI Component** | `src/components/gameplay/gameplay-board.tsx` | Papan main utama dengan `DndContext` (`Pointer`, `Touch`, `Keyboard` + `DragOverlay`), *tap-to-place*, status bar level/poin, & submit |
| **UI Component** | `src/components/gameplay/answer-slot-zone.tsx` | Zona 3 slot jawaban wajib (`JAWABANMU`) mendukung *drop*, tukar kartu antar-slot, tombol hapus `✕`, & tombol `Ulangi susunan` |
| **UI Component** | `src/components/gameplay/sentence-card-tray.tsx` | Baki `KARTU CERITA` berisi 5–7 kartu kalimat (tanpa kode huruf `A–G`) & slot placeholder saat kartu dipakai |
| **UI Component** | `src/components/gameplay/hint-popup-modal.tsx` | Modal popup **Petunjuk** ramah anak (`createPortal` ke `document.body`, header kuning, tutup via `Mengerti` / `✕` / `Esc`) |
| **UI Component** | `src/components/gameplay/feedback-overlay.tsx` | `IncorrectFeedbackBanner` (banner lembut dengan `BunnySticker`, 1 tombol `Petunjuk`, & `Coba Lagi`) serta `FeedbackOverlay` saat jawaban benar |
| **UI Component** | `src/components/common/kawaii-stickers.tsx` | Penambahan 2 stiker umpan balik: `BunnySticker` (belum tepat) dan `GiftSticker` (level selesai / level baru terbuka) |
| **Server Helper** | `src/lib/student-gameplay.ts` | Helper server-only `getPlayableLevelQuestionForStudent()` dan `getStudentAttemptResult()` dengan guard keamanan sekuensial |
| **Backend API** | `src/app/api/student/play/[levelQuestionId]/route.ts` | `GET /api/student/play/[levelQuestionId]` — kirim payload soal aman tanpa kode `A–G`, kunci jawaban, maupun teks `hint` |
| **Backend API** | `src/app/api/student/play/[levelQuestionId]/attempts/route.ts` | `POST /api/student/play/[levelQuestionId]/attempts` — validasi 3 kartu, cek signature jawaban, hitung skor, simpan `attempts` & progres, & unlock level berikutnya |
| **Backend API** | `src/app/api/student/play/[levelQuestionId]/hint/route.ts` | `POST /api/student/play/[levelQuestionId]/hint` — verifikasi `>= 1×` attempt salah sebelum mengembalikan teks `hint` |
| **Backend API** | `src/app/api/student/results/[attemptId]/route.ts` | `GET /api/student/results/[attemptId]` — ambil detail percobaan milik siswa yang terautentikasi |
| **Styling** | `src/app/globals.css` | Penambahan animasi `animate-bounce-once` dan `animate-float-up` untuk umpan balik perayaan |

---

## 2. Alur Sistem (User & System Flow)

### A. Memuat Soal Gameplay (`/student/play/[levelQuestionId]`)
1. Server memvalidasi `getStudentSession()`, lalu memanggil `getPlayableLevelQuestionForStudent()` untuk memeriksa bahwa level berstatus `published`, terbuka, dan soal posisi ke-$k$ sudah terbuka. Jika terkunci, halaman menampilkan state terkunci dan API mengembalikan `403 Forbidden`.
2. Payload ke client hanya berisi rumus (`operationExpression`), instruksi, `requiredSlots` (`3`), daftar `cards` (hanya `id`, `content`, `position` **tanpa `code` A–G**), serta flag `hasHint` dan `hintUnlocked`. Kunci jawaban dan teks `hint` tetap disimpan di server.

### B. Interaksi Penyusunan Kartu (`@dnd-kit` & *Tap-to-Place*)
1. **Drag-and-Drop:** Siswa dapat menyeret kartu dari **KARTU CERITA** ke slot 1–3, memindahkan atau menukar kartu antar-slot, maupun menyeret kartu dari slot kembali ke baki (`@dnd-kit/core` `PointerSensor`, `TouchSensor`, dan `KeyboardSensor`).
2. ***Tap-to-Place*:** Mengetuk kartu di baki langsung mengisi slot kosong pertama; jika seluruh slot penuh, kartu ditandai terpilih dan mengetuk salah satu slot akan menggantinya.
3. Tombol `✕` menghapus kartu pada slot tertentu ke baki, dan **Ulangi susunan** mengosongkan seluruh slot.
4. Tombol **Cek Jawaban** nonaktif hingga seluruh 3 slot terisi penuh.

### C. Validasi Jawaban, Skor & Hint System
1. Saat **Cek Jawaban** diklik, client mengirim `POST /api/student/play/[levelQuestionId]/attempts` berisi 3 `submitted_card_ids`.
2. Backend memvalidasi payload via `submitAnswerSchema` (`src/lib/validations/gameplay.ts`), memastikan tidak ada kartu duplikat dan seluruh kartu milik soal terkait, lalu membangun `submittedSignature` dan mencocokkannya terhadap seluruh baris `question_answer_sequences`.
3. **Jika Jawaban Salah (`isCorrect: false`):**
   - Server mencatat attempt (`score_awarded = 0`), menambah `total_attempts` pada `question_progress`, dan memperbarui `last_active_at` siswa.
   - Slot bergetar (`animate-wiggle`), susunan kartu **tetap dipertahankan di slot**, dan `IncorrectFeedbackBanner` muncul dengan **1 tombol `Petunjuk`** (jika soal memiliki `hint`) serta tombol **`Coba Lagi`**.
   - Ketika **`Coba Lagi`** diklik atau kartu diubah, banner beserta tombol **`Petunjuk`** menghilang kembali hingga percobaan salah berikutnya.
   - Saat **`Petunjuk`** diklik, client memanggil `POST .../hint`. Server memverifikasi bahwa siswa memiliki minimal `>= 1` attempt salah di `attempts` (`403` jika belum) sebelum mengirimkan teks `hint` ke `HintPopupModal`.
4. **Jika Jawaban Benar (`isCorrect: true`):**
   - Penyelesaian pertama memperoleh skor `100` (percobaan 1), `80` (percobaan 2), `60` (percobaan 3), atau `40` (percobaan 4+). Jika *replay* (soal sudah pernah selesai), skor tambahan bernilai `0` dan `best_score` tetap terjaga.
   - `question_progress` diperbarui (`is_completed = true`, membuka soal $k+1$ secara otomatis). Jika seluruh soal dalam level telah selesai, `level_progress` level saat ini ditandai `'completed'` dan level `published` berikutnya otomatis dibuka (`status = 'unlocked'`).
   - Client menampilkan `FeedbackOverlay` berisi ucapan perayaan, perolehan poin, info jika level berikutnya terbuka, serta tombol **Kembali ke Level**, **Soal Berikutnya**, dan **Lihat Detail Hasil Pengerjaan** (`/student/results/[attemptId]`).

---

## 3. Tampilan / UI

- **Desain Papan Main:** Mengacu pada `PlayBoard.jsx` dan `StudentPlay.jsx` — papan putih `rounded-[28px]` di atas kanvas ungu, pill status `Level X • Soal Y/N` & badge `✓ Pernah Selesai`, chip skor bintang di kanan atas, serta maksimal 2 stiker dekoratif (`CloudSticker`, `FlowerSticker`) di sisi luar papan.
- **Rumus & Kartu:** Kotak rumus ungu `#6827C7` berbayangan solid, area kiri **JAWABANMU** (`lg:col-span-6`), area kanan **KARTU CERITA** (`lg:col-span-6`), serta banner error lembut dengan `BunnySticker`.
- **Halaman Hasil (`/student/results/[attemptId]`):** Menampilkan kartu ringkasan benar/belum tepat, daftar **Susunan Ceritamu** (`1–3`) tanpa membocorkan kunci jawaban, serta tombol **Soal Berikutnya**, **Mainkan Lagi / Coba Lagi**, **Kembali ke Level**, dan **Beranda**.

---

## 4. API Endpoints & Logic Backend

| Endpoint | Method | Deskripsi |
|---|---|---|
| `/api/student/play/[levelQuestionId]` | `GET` | Mengambil detail soal gameplay aman beserta status *unlock* dan progres soal |
| `/api/student/play/[levelQuestionId]/attempts` | `POST` | Validasi susunan 3 kartu via `submitAnswerSchema`, hitung skor `100/80/60/40` (atau `0` *replay*), simpan ke `attempts` & `question_progress`, serta update `level_progress` |
| `/api/student/play/[levelQuestionId]/hint` | `POST` | Cek riwayat `is_correct = false` pada `attempts` (`>= 1`) lalu kembalikan kolom `questions.hint` |
| `/api/student/results/[attemptId]` | `GET` | Mengambil detail hasil satu percobaan milik siswa aktif (`attempts` + kalimat pilihan) |

- **Integritas & Keamanan Server:** Menggunakan `createAdminClient()` di balik autentikasi cookie `getStudentSession()` sehingga siswa tidak dapat membaca tabel `question_answer_sequences` maupun memanipulasi skor dan progres secara langsung dari sisi klien.

---

## 5. Logic Frontend & Compatibility

- **Accessibility & Touch:** `GameplayBoard` menyertakan region `aria-live="polite"` untuk pengumuman penempatan kartu, mendukung navigasi keyboard `@dnd-kit`, serta toleransi sentuhan (`TouchSensor` delay `140ms`).
- **Portal Modal & Cache Components:** `HintPopupModal` dan `FeedbackOverlay` dirender melalui `createPortal(..., document.body)`, dan seluruh halaman server dinamis (`/student/play/[levelQuestionId]` dan `/student/results/[attemptId]`) menggunakan `<Suspense>` sesuai aturan `cacheComponents: true` di Next.js 16.
