# F03 — Teacher Shell & Classroom CRUD

**Branch:** `feature/f03-teacher-classroom`  
**PIC:** Anggota A  
**Status:** Selesai & Terverifikasi (`npm run lint`, `npm run build`)

---

## 1. Ringkasan Fitur

Fitur **F03** membangun antarmuka manajemen profesional untuk Guru (`TeacherSidebarLayout`), **Dashboard Guru**, **CRUD Manajemen Kelas** (tanpa `grade_level`, lengkap dengan kode kelas 6 karakter, salin kode, Mode Proyektor, arsip, edit, & hapus kelas), serta **Manajemen Siswa per Kelas** (daftar siswa, pencarian nama, & keluarkan siswa).

### Daftar File yang Dibuat / Diperbarui

| Layer | File | Fungsi |
|---|---|---|
| **Frontend Page** | `src/app/teacher/dashboard/page.tsx` | Dashboard Guru (`/teacher/dashboard`) dengan 4 stat cards & daftar *Kelas Saya* |
| **Frontend Page** | `src/app/teacher/classrooms/page.tsx` | Daftar Manajemen Kelas (`/teacher/classrooms`) + tombol *Buat Kelas Baru* |
| **Frontend Page** | `src/app/teacher/classrooms/[id]/page.tsx` | Detail Kelas (`/teacher/classrooms/[id]`) tab *Ringkasan* |
| **Frontend Page** | `src/app/teacher/classrooms/[id]/students/page.tsx` | Detail Kelas (`/teacher/classrooms/[id]/students`) tab *Siswa* |
| **Layout & Skeleton** | `src/components/teacher/teacher-sidebar-layout.tsx` | Shared layout Guru (Sidebar: Dashboard, Kelas, Bank Soal; Header Breadcrumb + Dropdown Profil & Konfirmasi Logout) |
| **Layout & Skeleton** | `src/components/teacher/teacher-skeleton.tsx` | Komponen `TeacherPageSkeleton` untuk `<Suspense>` fallback seluruh halaman panel guru |
| **UI Component** | `src/components/classroom/classroom-card.tsx` | Kartu ringkasan kelas di Dashboard Guru |
| **UI Component** | `src/components/classroom/create-classroom-modal.tsx` | Modal *Buat Kelas Baru* & *Edit Informasi Kelas* |
| **UI Component** | `src/components/classroom/projector-code-modal.tsx` | Modal *Mode Proyektor* dengan font Fredoka ukuran besar |
| **UI Component** | `src/components/classroom/classroom-detail-header.tsx` | Header Detail Kelas (Edit, Arsipkan/Aktifkan, Hapus Kelas, Salin Kode, Mode Proyektor, & Tab Navigasi) |
| **UI Component** | `src/components/classroom/copy-code-pill.tsx` | Tombol salin kode kelas pada tabel Manajemen Kelas |
| **UI Component** | `src/components/classroom/student-table.tsx` | Tabel daftar siswa dengan pencarian nama & konfirmasi keluarkan siswa |
| **Backend API** | `src/app/api/teacher/dashboard/route.ts` | `GET /api/teacher/dashboard` — statistik guru & daftar kelas |
| **Backend API** | `src/app/api/teacher/classrooms/route.ts` | `GET|POST /api/teacher/classrooms` — list & buat kelas baru |
| **Backend API** | `src/app/api/teacher/classrooms/[id]/route.ts` | `GET|PATCH|DELETE /api/teacher/classrooms/[id]` — detail, edit/arsip, & hapus kelas |
| **Backend API** | `src/app/api/teacher/classrooms/[id]/students/route.ts` | `GET /api/teacher/classrooms/[id]/students` — daftar siswa per kelas |
| **Backend API** | `src/app/api/teacher/classrooms/[id]/students/[studentId]/route.ts` | `DELETE /api/teacher/classrooms/[id]/students/[studentId]` — keluarkan siswa |
| **Server Helper** | `src/lib/teacher-auth.ts` | Helper `getAuthenticatedTeacher()` & `generateClassroomCode()` |
| **Validasi & Layout** | `src/lib/validations/classroom.ts`, `src/app/layout.tsx`, `src/lib/student-session.ts` | Penyesuaian tipe `classroomSchema`, `suppressHydrationWarning`, & `await connection()` |

---

## 2. Alur Sistem (User & System Flow)

### A. Dashboard Guru (`/teacher/dashboard`)
1. Setelah login, guru masuk ke `/teacher/dashboard` yang dibungkus `<Suspense fallback={<TeacherPageSkeleton variant="dashboard" />}>`.
2. Sistem memverifikasi sesi via `getAuthenticatedTeacher()`, lalu menampilkan 4 kartu statistik (**Total Kelas**, **Siswa Aktif**, **Level Dipublikasikan**, **Soal Mandiri**) dan maksimal 4 kelas terbaru pada bagian **Kelas Saya**.

### B. Manajemen Kelas (`/teacher/classrooms` & `/teacher/classrooms/[id]`)
1. Guru membuka menu **Kelas** di sidebar.
2. Klik **+ Buat Kelas Baru** $\rightarrow$ isi *Nama Kelas* & *Deskripsi Singkat (Opsional)* $\rightarrow$ `POST /api/teacher/classrooms` otomatis menghasilkan kode unik 6 karakter (tanpa `0/O/1/I`).
3. Klik **Detail & Level →** untuk membuka `/teacher/classrooms/[id]`. Di header kelas, guru dapat:
   - **Edit** informasi kelas (`PATCH /api/teacher/classrooms/[id]`).
   - **Arsipkan / Aktifkan** status kelas (`PATCH`).
   - **Hapus** kelas secara permanen dengan modal konfirmasi (`DELETE`).
   - **Salin** kode atau membuka **Mode Proyektor**.

### C. Manajemen Siswa (`/teacher/classrooms/[id]/students`)
1. Guru membuka tab **Siswa**.
2. Guru dapat mencari siswa berdasarkan nama secara langsung di client, melihat poin, soal selesai, tanggal bergabung, serta aktivitas terakhir.
3. Klik **Keluarkan** untuk membuka modal konfirmasi $\rightarrow$ `DELETE /api/teacher/classrooms/[id]/students/[studentId]`.

---

## 3. Tampilan / UI

- **Teacher Sidebar Layout (`TeacherSidebarLayout`):**
  - Sidebar terbuka secara default di layar `md+` (`768px+`) dengan toggle perkecil (`w-[72px]`) dan drawer mobile; berisi 3 menu utama: **Dashboard**, **Kelas**, dan **Bank Soal (Referensi)**.
  - Top header menampilkan breadcrumb dinamis dan dropdown profil guru (`Nama`, `Guru Matematika`, inisial avatar) yang berisi tautan **Lihat Mode Siswa** (`/join`) dan **Keluar** (memicu modal konfirmasi *Keluar dari Akun Guru?*).
- **Mode Proyektor:** Menggunakan font **Fredoka** (`font-sans`) berukuran besar (`text-5xl sm:text-7xl`) agar mudah dibaca siswa di depan kelas.
- **Skeleton Loading:** Seluruh halaman guru menggunakan `TeacherPageSkeleton` saat streaming data server berlangsung.

---

## 4. API Endpoints & Logic Backend

| Endpoint | Method | Deskripsi |
|---|---|---|
| `/api/teacher/dashboard` | `GET` | Mengambil ringkasan 4 metrik & daftar kelas milik guru |
| `/api/teacher/classrooms` | `GET`, `POST` | List kelas guru & buat kelas baru dengan auto-retry generator kode 6 karakter |
| `/api/teacher/classrooms/[id]` | `GET`, `PATCH`, `DELETE` | Detail kelas, update nama/deskripsi/status arsip, & hapus kelas (cek `teacher_id`) |
| `/api/teacher/classrooms/[id]/students` | `GET` | List siswa di kelas beserta total skor & soal selesai (mendukung `?q=`) |
| `/api/teacher/classrooms/[id]/students/[studentId]` | `DELETE` | Menghapus siswa dari kelas setelah validasi kepemilikan kelas |

---

## 5. Logic Frontend & Compatibility

- **Next.js 16 Cache Components:**
  - `getAuthenticatedTeacher()` dan `getStudentSession()` memanggil `await connection()` sebelum membaca cookies/auth agar tidak memicu error prerendering `Date.now()`.
  - Halaman dinamis (`/teacher/classrooms/[id]`, dll.) meneruskan `params` ke dalam komponen anak di dalam `<Suspense>` sebelum melakukan `await params`.
- **Validasi:** Menggunakan `classroomSchema` (`zod`) bersama `react-hook-form` (`zodResolver`) pada `CreateClassroomModal`.
