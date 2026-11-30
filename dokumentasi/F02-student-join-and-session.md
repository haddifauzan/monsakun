# F02 — Student Join & Session

**Branch:** `feature/f02-student-join`  
**PIC:** Anggota A  
**Status:** Selesai & Terverifikasi (`npm run lint`, `npm run build`)

---

## 1. Ringkasan Fitur

Fitur **F02** membangun alur bergabung siswa ke kelas menggunakan **Kode Kelas (6 karakter)** dan **Nama Siswa** tanpa memerlukan email, password, ataupun PIN. Sesi siswa dikelola secara aman melalui `httpOnly` cookie yang terhubung ke tabel `public.students`, lengkap dengan pemulihan sesi jika siswa masuk kembali menggunakan nama yang sama (*case-insensitive*), modal **Profilku**, dan aksi **Keluar dari Kelas**.

### Daftar File yang Dibuat / Diperbarui

| Layer | File | Fungsi |
|---|---|---|
| **Frontend Page** | `src/app/join/page.tsx` | Halaman Join Classroom (`/join`) dengan `<Suspense>` |
| **Frontend Page** | `src/app/student/dashboard/page.tsx` | Kerangka awal `/student/dashboard` (header + pemicu modal Profilku) |
| **UI Component** | `src/components/student/student-join-stepper.tsx` | Form join 2 langkah (Kode Kelas $\rightarrow$ Nama Siswa), prompt pemulihan sesi, & deteksi sesi aktif |
| **UI Component** | `src/components/student/student-profile-modal.tsx` | Modal **Profilku** (avatar stiker, nama, kelas, tanggal gabung, Total Poin, Soal Selesai, tombol Keluar) |
| **UI Component** | `src/components/student/leave-classroom-dialog.tsx` | Dialog konfirmasi sebelum keluar dari kelas aktif |
| **Backend API** | `src/app/api/student/validate-code/route.ts` | `POST /api/student/validate-code` — validasi kode kelas aktif |
| **Backend API** | `src/app/api/student/join/route.ts` | `POST /api/student/join` — daftar siswa baru / pulihkan sesi siswa & terbitkan `httpOnly` cookie |
| **Backend API** | `src/app/api/student/leave/route.ts` | `POST /api/student/leave` — hapus cookie sesi siswa |
| **Backend API** | `src/app/api/student/session/route.ts` | `GET /api/student/session` — validasi dan ambil info sesi siswa aktif |
| **Server Helper** | `src/lib/student-session.ts` | Helper server-only `getStudentSession()` |
| **Middleware** | `src/lib/supabase/middleware.ts` | Proteksi rute `/student/*` (redirect ke `/join` jika belum ada cookie sesi siswa) |
| **Migration SQL** | `supabase/migrations/20261126000000_initial_schema.sql` | Penambahan `GRANT` permission schema/tabel untuk role `service_role` dan `authenticated` |

---

## 2. Alur Sistem (User & System Flow)

### A. Alur Join Classroom 2 Langkah (`/join`)
1. **Cek Sesi Aktif:** Server memeriksa `getStudentSession()`. Jika siswa sudah punya sesi aktif di suatu kelas, halaman `/join` menampilkan kartu *"Halo, [Nama]!"* dengan tombol **Lanjut Main** (`/student/dashboard`) dan **Keluar dari Kelas**.
2. **Langkah 1 — Kode Kelas:** Siswa memasukkan kode kelas 6 karakter (otomatis huruf kapital). Saat klik **Lanjut**, client memanggil `POST /api/student/validate-code`. Jika valid & aktif, sistem menampilkan chip hijau berisi nama kelas dan nama guru lalu lanjut ke Langkah 2.
3. **Langkah 2 — Nama Siswa:** Siswa mengisi nama panggilan lalu klik **Masuk Kelas** (`POST /api/student/join`).
   - Jika nama belum ada di kelas tersebut: server membuat record baru di `students`, membuka level `published` pertama di `level_progress` (jika ada), menerbitkan cookie `httpOnly` `monsakun_student_session`, dan mengarahkan siswa ke `/student/dashboard`.
   - Jika nama sudah ada di kelas tersebut (*case-insensitive*): server mengembalikan `409 Conflict` (`code: "NAME_EXISTS"`), dan UI menampilkan pilihan:
     - **Ya, Lanjutkan Progresku** $\rightarrow$ mengirim ulang dengan `recoverExisting: true`, memperbarui `session_token` siswa tersebut sehingga seluruh poin & progres sebelumnya tetap utuh.
     - **Ganti Nama Lain** $\rightarrow$ mengosongkan input nama agar siswa lain bisa menambahkan nama belakang/inisial.

### B. Alur Modal Profilku & Keluar dari Kelas
1. Pada header `/student/dashboard`, siswa menekan tombol pil nama (`👤 [Nama]`) untuk membuka modal **Profilku** (`StudentProfileModal`).
2. Modal menampilkan identitas siswa, nama kelas, tanggal bergabung, akumulasi **Total Poin**, dan **Soal Selesai** dari `question_progress`.
3. Menekan **Keluar dari Kelas** membuka `LeaveClassroomDialog` yang menjelaskan bahwa progres tetap tersimpan untuk guru. Setelah dikonfirmasi, `POST /api/student/leave` menghapus cookie sesi dan mengarahkan siswa kembali ke `/join`.

---

## 3. Tampilan / UI

- **Halaman `/join`:**
  - Latar belakang ungu `#9B17AC` dengan pola geometris tipis (`+`, `○`, `□`).
  - Top navbar berisi logo `StarSticker` **MONSAKUN** di kiri dan link `Saya Guru →` (`/login`) di kanan (tanpa tombol *Kembali ke Beranda* di navbar; tombol kembali tersedia di bagian bawah card).
  - Card putih terpusat (`rounded-[28px]`) dikelilingi 4 stiker flat 2D (`CloudSticker`, `StarSticker`, `FlowerSticker`, `RainbowSticker`), ukuran font besar dan ramah anak (`text-3xl` judul, `text-2xl` input kode).
- **Modal Profilku:**
  - Card putih `rounded-[28px]` dengan header `Profilku` + tombol tutup `✕`, kartu identitas ungu lembut `#F3EEFC`, dua kartu statistik kuning (`Total Poin`) dan hijau (`Soal Selesai`), serta tombol outline merah `Keluar dari Kelas`.

---

## 4. API Endpoints & Logic Backend

| Endpoint | Method | Deskripsi |
|---|---|---|
| `/api/student/validate-code` | `POST` | Validasi format kode kelas & cek keberadaan kelas `active` beserta nama guru |
| `/api/student/join` | `POST` | Validasi `studentJoinSchema`, cek nama *case-insensitive* (`.ilike`), insert siswa baru atau pulihkan `session_token` (`recoverExisting`), unlock level pertama, & set cookie `httpOnly` |
| `/api/student/leave` | `POST` | Menghapus cookie `monsakun_student_session` (`maxAge: 0`) |
| `/api/student/session` | `GET` | Mengembalikan data sesi siswa aktif atau `401 Unauthorized` |

- **Keamanan Cookie:** Cookie `monsakun_student_session` diset dengan `httpOnly: true`, `sameSite: "lax"`, `path: "/"`, dan `secure: true` saat production. Seluruh query tabel `students` dijalankan via `createAdminClient()` di sisi server.

---

## 5. Logic Frontend & Validasi

- **Validasi Input:** Menggunakan `studentJoinSchema` di `src/lib/validations/auth.ts` (kode 6–8 karakter alfanumerik uppercase; nama 2–60 karakter).
- **UX State:** Tombol **Lanjut** dan **Masuk Kelas** otomatis nonaktif hingga panjang input memenuhi syarat minimal, menampilkan `Loader2` saat request berjalan, serta menampilkan pesan error coral inline saat kode salah atau koneksi bermasalah.
- **Next.js 16 Cache Components Compatibility:** Halaman `/join` dan `/student/dashboard` membungkus pembacaan cookie (`getStudentSession()`) di dalam `<Suspense>` agar kompatibel dengan Partial Prerender (`◐`).
