# F05 — Bank Soal & Default Question Picker

**Branch:** `feature/f05-bank-soal`  
**PIC:** Anggota B (R Mohammad Fikry M S)  
**Status:** Selesai & Terverifikasi (`npm run lint`, `npm run build`)

---

## 1. Ringkasan Fitur

Fitur **F05** membangun **Bank Soal (Referensi Guru)** di `/teacher/questions`, **50 soal bawaan MONSAKUN ramah anak SD** (10 soal per level untuk Level 1–5, dengan variasi 5/6/7 kartu, posisi kartu teracak, dan alternatif jawaban multi-urutan maupun beda kartu), **Default Question Picker Drawer** yang otomatis memfilter soal bawaan sesuai `level_number`, **Preview Interaktif Mode Guru**, serta **Attach & Detach Soal** di dalam halaman Detail Level.

### Daftar File yang Dibuat / Diperbarui

| Layer | File | Fungsi |
|---|---|---|
| **Database Migration** | `supabase/migrations/20261201000000_f05_rls_and_reorder_rpc.sql` | Menambahkan RLS policies pada `question_cards`, `question_answer_sequences`, `question_answer_sequence_cards`, & `level_questions` |
| **Database Seed** | `supabase/seed.sql` | 5 `level_templates` + **50 soal bawaan SD** (`is_default = true`): Level 1–2 (5 kartu), Level 3–4 (6 kartu), Level 5 (7 kartu) dengan posisi kartu acak & alternatif kunci jawaban |
| **Frontend Page** | `src/app/teacher/questions/page.tsx` | Halaman **Bank Soal (Referensi Guru)** (`/teacher/questions`) dengan filter Level 1–5, pencarian, dan Preview |
| **Frontend Page** | `src/app/teacher/classrooms/[id]/levels/[levelId]/page.tsx` | Integrasi `DefaultQuestionPickerDrawer` dan daftar soal terpasang pada halaman Detail Level |
| **UI Component** | `src/components/questions/question-bank-view.tsx` | Tampilan utama Bank Soal (banner panduan ungu solid, tab filter Level 1–5, info penalaran level aktif, pencarian, & tabel soal) |
| **UI Component** | `src/components/questions/question-preview-dialog.tsx` | Modal Preview Interaktif Mode Guru sesuai prototype (papan ungu 3 slot + kartu cerita tanpa kode, tombol `Cek Jawaban ✓` tanpa simpan attempt, & accordion `Kunci Jawaban & Petunjuk`) |
| **UI Component** | `src/components/questions/default-question-picker-drawer.tsx` | Slide-over drawer di Detail Level untuk memilih & menyematkan soal bawaan yang otomatis terfilter sesuai `level_number` |
| **UI Component** | `src/components/questions/sortable-level-question-list.tsx` | Daftar soal terpasang berurutan `1..N` dengan tombol Preview dan Lepas soal |
| **Backend API** | `src/app/api/teacher/questions/default/route.ts` | `GET /api/teacher/questions/default?levelNumber=1..5&q=...` — daftar soal bawaan + kartu + kunci jawaban |
| **Backend API** | `src/app/api/teacher/levels/[levelId]/questions/attach/route.ts` | `POST /api/teacher/levels/[levelId]/questions/attach` — sematkan soal ke level (validasi `level_number`, duplikasi, & maks 10 soal) |
| **Backend API** | `src/app/api/teacher/levels/[levelId]/questions/[levelQuestionId]/route.ts` | `DELETE /api/teacher/levels/[levelId]/questions/[levelQuestionId]` — lepas soal (guard `attempts`), rapikan posisi `1..N`, & otomatis kembalikan ke `draft` jika soal `< 3` pada level `published` |
| **Validasi** | `src/lib/validations/question.ts` | Tambah `attachQuestionSchema` dengan validasi format UUID PostgreSQL |

---

## 2. Alur Sistem (User & System Flow)

### A. Bank Soal (`/teacher/questions`)
1. Guru membuka menu **Bank Soal (Referensi)** pada sidebar.
2. Sistem menampilkan 50 soal bawaan dari `questions` (`is_default = true`) beserta filter **Semua Level** dan **Level 1–5**, kolom pencarian (rumus, instruksi, isi kartu), serta tombol **Preview** interaktif mode guru.

### B. Sematkan & Lepas Soal di Detail Level
1. Guru membuka **Kelas → Level & Soal → Detail Level** (`/teacher/classrooms/[id]/levels/[levelId]`).
2. Klik **Pilih dari Bank Soal** untuk membuka drawer yang otomatis menampilkan 10 soal bawaan sesuai `level_number` level tersebut.
3. Klik **Sematkan** → `POST /api/teacher/levels/[levelId]/questions/attach` memvalidasi kepemilikan kelas, kesesuaian `level_number`, tidak duplikat (`409`), dan kuota maksimal 10 soal (`400`).
4. Klik ikon **Hapus (Lepas)** → `DELETE /api/teacher/levels/[levelId]/questions/[levelQuestionId]` menolak jika sudah ada `attempts` siswa (`409`), merapikan ulang posisi sisa soal menjadi `1..N`, dan mengembalikan status level ke `draft` jika jumlah soal turun di bawah 3 saat berstatus `published`.
