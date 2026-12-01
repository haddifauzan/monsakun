# Dokumentasi Fitur F06 — Custom Question Editor & Preview

## Ringkasan
Fitur **F06 (Custom Question Editor & Preview)** memungkinkan guru membuat, mengedit, dan mensimulasikan soal cerita mandiri secara langsung dalam level kelas MONSAKUN. Tampilan dan alur editor disesuaikan dengan prototype MONSAKUN (form terpadu di kiri, Live Preview interaktif di kanan, drawer Contoh Soal Referensi, dan daftar soal aktif di bawah).

---

## Fitur Utama
1. **Pembuatan Soal Mandiri (`Buat Soal`)**
   - Akses dari halaman Detail Level melalui tombol **+ Buat Soal Mandiri** (`/teacher/classrooms/[id]/levels/[levelId]/questions/new`).
   - Form terpadu dalam satu kartu putih:
     1. **Informasi Dasar**: `Rumus Target *` dan `Instruksi Soal *` (dengan target level terkait).
     2. **Opsi Kartu Kalimat (5–7 kartu)**: Dinamis `A`–`G` (minimal 5, maksimal 7 kartu). Penghapusan kartu otomatis me-remap kode kartu di kunci jawaban.
     3. **Urutan Jawaban Benar (3 Slot)**: Mendukung multi-alternatif urutan jawaban (`+ Tambah Alternatif`), setiap urutan wajib 3 kartu berbeda tanpa duplikasi.
     4. **Petunjuk (Wajib) `*`**: Wajib diisi (minimal 5 karakter, maksimal 300 karakter), divalidasi di frontend (UI & Zod) maupun backend API.
2. **Contoh Soal Referensi (Slide-Over Drawer)**
   - Tombol **Buka Contoh Soal Referensi** di kanan atas membuka drawer daftar soal bawaan MONSAKUN (filter Level 1–5).
   - Guru dapat melakukan **Preview** atau menekan **Gunakan Contoh Ini** untuk memuat template soal referensi langsung ke form editor.
3. **Interactive Live Preview (Tampilan Siswa)**
   - Panel kanan **LIVE PREVIEW (TAMPILAN SISWA)** langsung interaktif secara real-time:
     - Guru dapat menarik (*drag & drop*) atau mengetuk (*tap*) kartu dari **KARTU CERITA** ke 3 slot **JAWABANMU**.
     - Tombol **Cek Jawaban** memvalidasi susunan terhadap seluruh alternatif kunci jawaban di form (simulasi lokal, tidak menyimpan attempt ke database).
     - Saat jawaban salah, guru dapat menekan tombol **Petunjuk** untuk menguji tampilan hint wajib.
4. **Daftar Soal di Level (Bawah Editor)**
   - Menampilkan seluruh soal yang sudah terpasang di level (`x / 10 Soal`) beserta tombol **Preview**, **Edit** (khusus soal mandiri), dan **Hapus**.
5. **Edit Soal Mandiri**
   - Akses melalui `/teacher/classrooms/[id]/levels/[levelId]/questions/[questionId]/edit`.
   - Hanya soal mandiri (`is_default = false`) milik guru tersebut yang dapat diedit.

---

## Endpoint API
- `POST /api/teacher/levels/[levelId]/questions/custom`
  - Validasi Zod (`questionSchema`), termasuk **`hint` wajib (5–300 karakter)**, 5–7 kartu, minimal 1 kunci jawaban 3 kartu berbeda, dan kapasitas level maksimal 10 soal.
  - Menyimpan data ke `questions`, `question_cards`, `question_answer_sequences`, `question_answer_sequence_cards`, lalu menyematkannya ke `level_questions`.
- `GET /api/teacher/questions/[questionId]`
  - Mengambil detail soal (kartu + kunci jawaban) milik guru atau soal bawaan.
- `PATCH /api/teacher/questions/[questionId]`
  - Memperbarui metadata soal mandiri (termasuk `hint` wajib), kartu kalimat, dan variasi kunci jawaban. Menolak soal bawaan atau milik guru lain (`403`).

---

## File Terkait
- Validasi: `src/lib/validations/question.ts`
- API Routes:
  - `src/app/api/teacher/levels/[levelId]/questions/custom/route.ts`
  - `src/app/api/teacher/questions/[questionId]/route.ts`
- Halaman:
  - `src/app/teacher/classrooms/[id]/levels/[levelId]/questions/new/page.tsx`
  - `src/app/teacher/classrooms/[id]/levels/[levelId]/questions/[questionId]/edit/page.tsx`
- Komponen:
  - `src/components/questions/question-editor-form.tsx`
  - `src/components/questions/live-question-preview.tsx`
  - `src/components/questions/question-preview-modal.tsx`
