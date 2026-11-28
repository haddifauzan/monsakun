# MONSAKUN 🎮📐

**MONSAKUN** adalah platform permainan edukasi matematika berbasis web dengan pendekatan *Problem Posing* (penyusunan kartu cerita matematika) yang dirancang khusus untuk siswa Sekolah Dasar (SD) kelas 4, 5, dan 6.

Project ini dikembangkan sebagai tugas besar mata kuliah **Pemrograman Web dan Mobile** dengan fokus implementasi:
- Modern JavaScript/TypeScript Framework (**Next.js App Router & React 19**).
- Component-driven development & Design System (**shadcn/ui & Tailwind CSS v4**).
- Relational Database & Row-Level Security (**Supabase PostgreSQL 15+**).
- Server-side validation & REST API Route Handlers.
- Interactive drag-and-drop mechanics (**@dnd-kit**).
- Responsive & engaging playful UI (**Fredoka Font & Motion**).

---

## 🛠️ Tech Stack

| Layer | Teknologi |
|---|---|
| **Framework** | Next.js 16 (App Router, React 19, Server Components & Route Handlers) |
| **Language** | TypeScript (Strict mode) |
| **Styling** | Tailwind CSS v4, shadcn/ui tokens, `tw-animate-css` |
| **Typography** | Fredoka (Primary / Playful) & Inter (Neutral UI) via `next/font/google` |
| **Database & Auth** | Supabase PostgreSQL 15+, `@supabase/ssr`, `@supabase/supabase-js` |
| **Interactions** | `@dnd-kit/core`, `@dnd-kit/sortable`, `motion`, `lucide-react` |
| **Form & Validation** | React Hook Form, `@hookform/resolvers`, Zod |

---

## 📁 Struktur Folder Project

Struktur folder dirancang modular, bersih, dan memisahkan boundary tanggung jawab:

```text
monsakun/
├── public/                     # Static assets (logo, ilustrasi, icons)
├── src/
│   ├── app/                    # Next.js App Router (pages, layouts, route handlers)
│   │   ├── api/                # REST API Route Handlers
│   │   ├── globals.css         # Tailwind v4 theme, design tokens, custom font variables
│   │   ├── layout.tsx          # Root layout dengan konfigurasi font Fredoka & Inter
│   │   └── page.tsx            # Landing page MONSAKUN
│   ├── components/             # Reusable UI & Feature components
│   │   ├── ui/                 # shadcn/ui primitive components (Button, Input, dll)
│   │   ├── common/             # Shared components (Header, Navbar, Footer, Modals)
│   │   ├── classroom/          # Classroom management components (Teacher/Student)
│   │   ├── gameplay/           # Game board, card slots, problem posing dnd zone
│   │   └── questions/          # Question card rendering & question editor
│   ├── lib/
│   │   ├── supabase/           # Supabase client helpers
│   │   │   ├── client.ts       # Browser client (@supabase/ssr)
│   │   │   ├── server.ts       # Server client dengan cookies (@supabase/ssr)
│   │   │   ├── admin.ts        # Service-role admin client (server-only)
│   │   │   └── middleware.ts   # Session refresh handler
│   │   ├── validations/        # Zod validation schemas
│   │   │   ├── auth.ts         # Teacher login & student join validation
│   │   │   ├── classroom.ts    # Classroom CRUD validation
│   │   │   ├── level.ts        # Level management validation
│   │   │   ├── question.ts     # Custom question creation validation
│   │   │   └── gameplay.ts     # Answer submission validation
│   │   └── utils.ts            # General helpers (`cn` class merge)
│   ├── types/
│   │   ├── database.ts         # Supabase PostgreSQL database schema types
│   │   └── index.ts            # Domain & gameplay TypeScript interfaces
│   └── middleware.ts           # Next.js global request middleware
├── supabase/
│   ├── migrations/             # SQL migration files
│   │   └── 20261126000000_initial_schema.sql  # Skema lengkap database v2.0
│   └── seed.sql                # Default seed questions (Kelas 4 & 5)
├── .env.example                # Template environment variables
├── components.json             # Konfigurasi shadcn/ui
├── database-schema.md          # Spesifikasi lengkap skema database
├── design.md                   # Panduan desain & UI/UX tokens
├── PRD.md                      # Product Requirements Document
├── user-flow.md                # Diagram alur pengguna
└── package.json
```

---

## 🚀 Panduan Instalasi & Menjalankan Project

### 1. Prasyarat Sistem
- **Node.js**: versi `20.x` atau lebih baru (direkomendasikan LTS).
- **npm**: versi `10.x` atau lebih baru.
- Akun atau project aktif di **Supabase** ([supabase.com](https://supabase.com)).

### 2. Instalasi Dependensi
Clone repository dan jalankan instalasi paket:
```bash
npm install
```

### 3. Konfigurasi Environment Variables
Salin file `.env.example` menjadi `.env.local`:
```bash
cp .env.example .env.local
```
Buka file `.env.local` dan isi kredensial proyek Supabase Anda:
```env
# URL Proyek Supabase Anda
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co

# Public Anon Key (Aman digunakan di browser client)
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Service Role Key (SERVER-ONLY - RAHASIA, JANGAN DI-PUSH KE GITHUB)
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

> **PENTING**: `SUPABASE_SERVICE_ROLE_KEY` hanya digunakan di server (`src/lib/supabase/admin.ts`) untuk validasi jawaban dan pendaftaran sesi siswa. Kunci ini memiliki hak akses bypass RLS, sehingga **tidak boleh dipublikasikan atau digunakan di sisi client**.

---

## 🗄️ Setup Database Supabase

Database MONSAKUN menggunakan PostgreSQL yang telah dioptimalkan dengan skema relasional, RLS, dan seed soal bawaan.

### Menjalankan Migrasi & Seed

**Opsi A — Menggunakan Supabase Dashboard (Web):**
1. Buka [Supabase Dashboard](https://supabase.com/dashboard) dan pilih project Anda.
2. Buka menu **SQL Editor**.
3. Buat query baru, salin seluruh isi dari file:
   `supabase/migrations/20261126000000_initial_schema.sql`
   Lalu klik **Run**.
4. Setelah berhasil, buat query baru lagi dan salin isi dari:
   `supabase/seed.sql`
   Lalu klik **Run** untuk memasukkan kumpulan soal matematika bawaan kelas 4 & 5.

**Opsi B — Menggunakan Supabase CLI (Lokal):**
Jika Anda menggunakan Supabase CLI:
```bash
npx supabase db reset
```

---

## 💻 Script Pengembangan (NPM Scripts)

| Perintah | Deskripsi |
|---|---|
| `npm run dev` | Menjalankan local development server di `http://localhost:3000` |
| `npm run build` | Melakukan compile dan verifikasi build Next.js untuk production |
| `npm run start` | Menjalankan production server hasil build |
| `npm run lint` | Menjalankan pemeriksaan kode menggunakan ESLint |

---

## 🔐 Keamanan & Kolaborasi Tim

- File kredensial (`.env`, `.env.local`, `.env*.local`) sudah dikecualikan di `.gitignore` agar tidak terunggah ke repositori Git publik maupun privat.
- Gunakan selalu `.env.example` saat menambahkan variabel lingkungan baru agar rekan tim dapat menyesuaikan konfigurasi lokal mereka.
- Seluruh endpoint API yang melibatkan evaluasi jawaban siswa dilakukan secara **server-side** melalui Route Handlers untuk menjamin kunci jawaban tidak bocor ke browser siswa.
