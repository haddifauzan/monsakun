# F01 — Public Entry & Teacher Authentication

**Branch:** `feature/f01-teacher-auth`  
**PIC:** Anggota A  
**Status:** Selesai & Terverifikasi (`npm run lint`, `npm run build`)

---

## 1. Ringkasan Fitur

Fitur **F01** membangun gerbang masuk utama aplikasi **MONSAKUN** serta sistem autentikasi khusus Guru menggunakan **Supabase Auth** (Email + Password) tanpa alur verifikasi email sehingga guru bisa langsung masuk ke dashboard setelah mendaftar.

### Daftar File yang Dibuat / Diperbarui

| Layer | File | Fungsi |
|---|---|---|
| **Frontend Page** | `src/app/page.tsx` | Landing Page (`/`) dengan jalur **Masuk Guru** (`/login`) & **Gabung Kelas / Mulai** (`/join`) |
| **Frontend Page** | `src/app/login/page.tsx` | Halaman Login Guru (`/login`) |
| **Frontend Page** | `src/app/register/page.tsx` | Halaman Pendaftaran Guru (`/register`) |
| **Frontend Page** | `src/app/teacher/dashboard/page.tsx` | Halaman verifikasi sementara `/teacher/dashboard` dengan `<Suspense>` & tombol Logout |
| **UI Component** | `src/components/common/kawaii-stickers.tsx` | Komponen SVG stiker flat 2D (`StarSticker`, `CloudSticker`, `SunSticker`, `FlowerSticker`, `RainbowSticker`, `PencilSticker`, `BalloonSticker`) |
| **UI Component** | `src/components/auth/teacher-auth-form.tsx` | Komponen form Login & Register Guru |
| **UI Component** | `src/components/auth/logout-button.tsx` | Tombol Logout Guru |
| **Backend API** | `src/app/api/auth/register/route.ts` | Route Handler `POST /api/auth/register` (auto-confirm user via Admin Client) |
| **Backend API** | `src/app/api/auth/logout/route.ts` | Route Handler `POST /api/auth/logout` (`signOut`) |
| **Middleware** | `src/lib/supabase/middleware.ts` | Session refresh & route guard untuk `/teacher/*`, `/login`, dan `/register` |
| **Validasi** | `src/lib/validations/auth.ts` | Skema Zod `teacherLoginSchema` & `teacherRegisterSchema` |
| **Types** | `src/types/database.ts` | Penambahan `Enums`, `CompositeTypes`, dan `Relationships` pada `Views` untuk type-safety Supabase |

---

## 2. Alur Sistem (User & System Flow)

### A. Alur Landing Page (`/`)
1. Pengunjung membuka `/`.
2. Tersedia dua jalur utama:
   - **Siswa:** klik **Gabung Kelas** (di header) atau **▶ Mulai** (di hero) $\rightarrow$ diarahkan ke `/join` *(dikerjakan di F02)*.
   - **Guru:** klik **Masuk Guru** (di header) $\rightarrow$ diarahkan ke `/login`.

### B. Alur Registrasi Guru (`/register`) — Tanpa Verifikasi Email
1. Guru mengisi **Nama Lengkap**, **Email Guru**, **Kata Sandi**, dan **Konfirmasi Kata Sandi**.
2. Validasi client-side berjalan melalui `teacherRegisterSchema` (`react-hook-form` + `zodResolver`).
3. Form mengirim `POST /api/auth/register`.
4. Backend membuat akun melalui `createAdminClient().auth.admin.createUser(...)` dengan `email_confirm: true` dan `user_metadata: { full_name }`.
5. Trigger database `on_auth_user_created` otomatis menyisipkan baris baru ke tabel `public.teachers`.
6. Setelah respons `201 Created`, frontend langsung memanggil `supabase.auth.signInWithPassword({ email, password })`, melakukan `router.push("/teacher/dashboard")`, dan `router.refresh()`.

### C. Alur Login Guru (`/login`)
1. Guru mengisi **Email Guru** dan **Kata Sandi**.
2. Validasi client-side berjalan melalui `teacherLoginSchema`.
3. Frontend memanggil `supabase.auth.signInWithPassword({ email, password })`.
4. Jika gagal, tampilkan alert error inline: *"Email atau kata sandi tidak valid. Silakan coba lagi."*
5. Jika berhasil, cookie sesi Supabase tersimpan dan user diarahkan ke `/teacher/dashboard`.

### D. Alur Proteksi Rute & Logout
1. Setiap request melewati `updateSession(request)` di `src/lib/supabase/middleware.ts`.
2. Jika belum login (`!user`) dan mengakses `/teacher/*` $\rightarrow$ otomatis redirect ke `/login`.
3. Jika sudah login (`user`) dan mengakses `/login` atau `/register` $\rightarrow$ otomatis redirect ke `/teacher/dashboard`.
4. Saat klik **Keluar**, `LogoutButton` memanggil `POST /api/auth/logout`, menghapus sesi di Supabase Auth, lalu redirect ke `/login`.

---

## 3. Tampilan / UI

- **Landing Page (`/`):**
  - Latar belakang gradasi vertikal ungu ke biru (`#9B17AC` $\rightarrow$ `#6827C7` $\rightarrow$ `#438FE8`) dengan pola geometris tipis (`+`, `○`, `□`).
  - Header lebar (`max-w-7xl`) berisi logo `StarSticker` + `MONSAKUN`, tombol `Masuk Guru`, dan tombol `Gabung Kelas`.
  - Hero section lebar (`max-w-6xl`) dengan 4 stiker flat 2D dekoratif, headline utama, subjudul, dan tombol CTA `▶ Mulai`, diikuti panel putih **Cara Bermain MONSAKUN** berisi 3 langkah, pas dalam 1 layar desktop tanpa scroll.
- **Halaman Auth (`/login` & `/register`):**
  - Latar belakang `#F7F5FC` dengan top bar putih (`MONSAKUN` ungu di kiri, `← Kembali ke Beranda` di kanan).
  - Card putih terpusat (`max-w-md`) berisi judul, subjudul, `PencilSticker`, input form dengan focus ring ungu `#A51BB4`, tombol aksi penuh `#A51BB4`, serta tautan pindah mode antara Login dan Register.

---

## 4. API Endpoints & Logic Backend

### `POST /api/auth/register`
- **File:** `src/app/api/auth/register/route.ts`
- **Request Body:** `{ fullName, email, password, confirmPassword }`
- **Validasi:** `teacherRegisterSchema.safeParse(body)` (HTTP `400` jika tidak valid).
- **Logic:** Menggunakan `createAdminClient()` (`SUPABASE_SERVICE_ROLE_KEY`, server-only) untuk memanggil `admin.auth.admin.createUser` dengan `email_confirm: true` agar guru langsung aktif tanpa menunggu email konfirmasi. Jika email sudah terdaftar, mengembalikan `409 Conflict`.
- **Response Sukses:** `201 Created` `{ success: true }`.

### `POST /api/auth/logout`
- **File:** `src/app/api/auth/logout/route.ts`
- **Logic:** Membuat server client (`createClient()` dari `@/lib/supabase/server`) dan memanggil `supabase.auth.signOut()` untuk menghapus cookie sesi.
- **Response Sukses:** `200 OK` `{ success: true }`.

### Middleware `updateSession`
- **File:** `src/lib/supabase/middleware.ts`
- **Logic:** Menggunakan `createServerClient` dari `@supabase/ssr` untuk me-refresh token cookie dan mengecek `supabase.auth.getUser()`, lalu menerapkan aturan redirect untuk `/teacher/*`, `/login`, dan `/register`.

---

## 5. Logic Frontend & Validasi

- **Validasi Zod (`src/lib/validations/auth.ts`):**
  - `teacherLoginSchema`: `email` (format email wajib), `password` (minimal 6 karakter).
  - `teacherRegisterSchema`: `fullName` (2–120 karakter), `email` (format email wajib), `password` (minimal 6 karakter), `confirmPassword` (harus sama dengan `password`).
- **State Form (`TeacherAuthForm`):**
  - Menggunakan `react-hook-form` dengan `zodResolver` dan state `authError` untuk menampilkan pesan kesalahan validasi server/Supabase secara ramah pengguna.
  - Menggunakan `isSubmitting` untuk menonaktifkan tombol dan menampilkan spinner `Loader2` selama proses request berlangsung.
- **Next.js 16 Cache Components Compatibility:**
  - Pada `src/app/teacher/dashboard/page.tsx`, pembacaan cookie & data user via `createClient()` dibungkus dalam `<Suspense>` (`TeacherDashboardContent`) agar kompatibel dengan Next.js 16 Partial Prerender (`◐`).
