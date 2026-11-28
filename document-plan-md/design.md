# MONSAKUN — UI/UX Design Specification

| Field | Value |
|---|---|
| Document version | 1.0 |
| Source of truth | `PLAN.md` v1.2 (§13 Design Direction) |
| Companion documents | `PRD.md`, `database-schema.md`, `user-flow.md` |
| Design references | `design-references/reference-kidotv.webp`, `design-references/reference-stickers.webp` |

> **OPEN DECISION** items (OD-xx) are listed in `PRD.md` §17. Design-only open items are listed in [Section K](#k-open-design-decisions).

---

## Table of Contents
- [A. Design References](#a-design-references)
- [B. Typography](#b-typography)
- [C. Color System](#c-color-system)
- [D. Student Interface](#d-student-interface)
- [E. Teacher Interface](#e-teacher-interface)
- [F. Component Design System](#f-component-design-system)
- [G. Animation](#g-animation)
- [H. Responsive Behaviour](#h-responsive-behaviour)
- [I. Accessibility](#i-accessibility)
- [J. Design Guardrails (Do / Don't)](#j-design-guardrails-do--dont)
- [K. Open Design Decisions](#k-open-design-decisions)
- [L. Requirement Traceability](#l-requirement-traceability)

---

## A. Design References

### A.1 Reference 1 — KidoTV website (`reference-kidotv.webp`)

**What the image shows.** A children's TV portal: saturated purple page background with faint geometric shapes; a hero with large white heavy-weight title, a yellow pill CTA, and 3D characters; a white rounded "schedule strip" with a yellow label block ("TODAY / ALL DAYS"); a large white rounded panel containing a **2 × 2 grid of menu tiles** (big circular illustration on a colour disc + bold title + one-line subtitle + coloured pill button in red / blue / green / violet); a promo card; a white footer. Rounded corners everywhere, soft shadows, circular icon buttons in the header, small coloured status chips ("LIVE", "NEW").

**What MONSAKUN borrows (structure and mood, not assets):**

| Observed in reference | Used in MONSAKUN as |
|---|---|
| Purple page canvas with faint shape pattern | Student shell background: flat Primary Purple with a few low-opacity flat shapes (no gradient) |
| White rounded panel holding a 2 × 2 grid of menu tiles, each with disc illustration + title + subtitle + pill button | **Student Dashboard main menu** (Play / Levels / My Progress / Leaderboard) |
| Yellow label block + white strip ("TODAY") | **Continue Playing strip**: yellow label block ("Lanjut Main") + current level/question + progress |
| Pill buttons in distinct colours, one per tile | Student action buttons — one accent per tile, consistent meaning |
| Circular white icon buttons in header (search, profile) | Student header: profile and (optional) sound/help round buttons |
| Small coloured chips ("NEW", "LIVE") | Status chips: `Baru`, `Terbuka`, `Terkunci`, `Selesai` (always icon + text) |
| Footer band | Minimal student footer (optional); teacher shell does not use it |
| Heavy, rounded, bold title type | Fredoka headings (see §B) |

**What MONSAKUN explicitly does NOT take from Reference 1:**
- ❌ **3D rendering** (glossy, volumetric characters/icons, deep drop shadows) → all artwork is **flat 2D**.
- ❌ KidoTV logo, name, characters (Puko & Kiko), copy, show listings, or exact layout.
- ❌ Magenta-to-violet **gradient** hero. MONSAKUN uses solid colours (§C.5).
- ❌ Any mascot-led composition. There is **no main mascot**.

### A.2 Reference 2 — Kawaii stickers (`reference-stickers.webp`)

**What the image shows.** A 6 × 6 sheet (36 stickers) on a white background: star, flower, cloud, frog, sun, house; heart, bunny, toast, mug, apple, tulip; car, pencil, cactus, cupcake, candy, duck; red tulip, chick, water drop, rainbow, white cloud, blueberry; mouse, spiky burst, party-hat tree, onigiri, balloon, gift; broccoli, beret cloud, donut, crescent moon, butterfly, watermelon.

**Sticker anatomy (to follow for every decorative asset):**
- Solid flat fills, **no outlines**, no gradients, no inner shading or glossy highlights.
- Simple rounded silhouettes built from basic shapes.
- Face: two small dark oval/dot eyes + a small "U" smile; optional soft pink cheek dots; sometimes a winking or closed-eye variant.
- Short black **oval feet** on most character-like stickers; objects without feet (sun, house, car) stay purely geometric.
- Bright, friendly palette: warm yellow, coral/red, pink, sky blue, grass green, violet.
- Ample negative space; each sticker reads at 48 px.

**Use in MONSAKUN.** Stickers are **decorative only** (PLAN §13.4): they never act as a mascot, narrator, or guide, never speak, and never carry instructions. The same sticker may appear as a recurring decoration but is not tied to a named character.

**Recommended sticker vocabulary (from the reference + PLAN):**

| Context | Stickers |
|---|---|
| Landing / join page | star, flower, cloud, sun, rainbow, balloon |
| Student Dashboard welcome | star, cloud, flower, apple, pencil |
| Dashboard tile discs | star (Play), pencil/house (Levels), butterfly/rainbow (Progress), duck/medal-style star (Leaderboard) |
| Gameplay (very sparse, edges only) | cloud, flower — max 2, `aria-hidden`, never overlapping cards/slots |
| Correct feedback | star, balloon, rainbow, gift |
| Incorrect feedback (gentle) | cloud, water drop, bunny — soft, never negative or scary |
| Level complete / unlock | gift, balloon, party-hat tree, star burst |
| Empty states | frog, bunny, cactus, moon (sleepy), toast |
| Loading | spinning/bouncing star or donut |
| Teacher UI | rare: empty states and login only |

**Asset production.** Final sticker files (SVG, flat, transparent) are placed in `public/stickers/` and registered in a single manifest. Whether they are drawn originally or derived from the reference sheet is **OD-24** (licensing/provenance). Meanwhile developers may use simple geometric placeholders in the same anatomy.

### A.3 Synthesis
Student UI = **KidoTV structure & colour energy** + **sticker anatomy decoration**, executed **flat**. Teacher UI = the same brand colours and rounded vocabulary, calmer and denser.

---

## B. Typography

### B.1 Font families

| Role | Font | Notes |
|---|---|---|
| **Primary** | **Fredoka** (variable, weights 400–700) | Headings, titles, student navigation, instructions, buttons, scores, card text in gameplay |
| Companion (teacher dense UI) | Proposed: **Inter** (or any neutral readable sans) | Tables, form helper text, long lists. *Proposed by this document; PLAN only says "suitable sans-serif" — see K-03* |
| Fallback stack | `ui-rounded, "Nunito", system-ui, sans-serif` | Prevents layout shift if fonts fail |

Load with `next/font` (self-hosted, `display: swap`), subsetting to Latin.

### B.2 Type scale

Fluid sizes use `clamp()` so tablets and phones scale smoothly. Values are *min → max*.

| Token | Student (px) | Teacher (px) | Weight | Line height | Typical use |
|---|---|---|---|---|---|
| `display` | 40 → 56 | — | 700 | 1.1 | Landing/Join hero, level-complete title |
| `h1` | 32 → 44 | 28 → 32 | 700 | 1.15 | Page title |
| `h2` | 26 → 32 | 22 → 24 | 600 | 1.2 | Section title |
| `h3` | 22 → 26 | 18 → 20 | 600 | 1.25 | Card title |
| `question` | 22 → 30 | 18 → 20 | 500 | 1.35 | Gameplay instruction & target operation |
| `operation` | 32 → 48 | 24 → 28 | 700 | 1.1 | The formula (e.g. `5 + 3 = ?`) — tabular numerals |
| `body-lg` | 18 → 20 | 16 | 400 | 1.5 | Student body copy |
| `body` | 16 | 14 → 15 | 400 | 1.5 | Teacher body, forms |
| `card-text` | 18 → 22 | 16 | 500 | 1.35 | Sentence card text |
| `button` | 18 → 20 | 14 → 15 | 600 | 1 | Buttons |
| `caption` | 14 | 12 → 13 | 400 | 1.4 | Hints, helper text, table meta |
| `score` | 28 → 40 | 20 → 24 | 700 | 1 | Points, ranks |

### B.3 Rules
- Student body text is never below **16 px**; interactive labels never below **18 px**.
- Sentence-card text must wrap (never truncate) and the card grows in height; max line length ≈ 32–40 characters on cards, ≈ 60–70 elsewhere.
- Use **tabular numerals** (`font-variant-numeric: tabular-nums`) for operations, scores, ranks, and tables.
- Use sentence case; avoid ALL-CAPS paragraphs (small ALL-CAPS only in chips).
- Responsive: one fluid scale; on viewports < 480 px student `display` caps at 36 px.
- The multiplication/division signs use **×** and **÷** (as in the seed content), never `x` or `/`.

---

## C. Color System

### C.1 Brand palette (fixed by PLAN §13.3)

| Token | Hex | Role |
|---|---|---|
| `--color-primary` Primary Purple | `#A51BB4` | Brand colour; student canvas; primary teacher accent |
| `--color-violet` Deep Violet | `#6827C7` | Background accents, deep sections, active states |
| `--color-yellow` Yellow | `#FFC928` | Highlights, primary CTA on dark/purple |
| `--color-coral` Coral | `#F45B5B` | Error, "try again", playful accents |
| `--color-blue` Blue | `#438FE8` | Secondary actions, info |
| `--color-green` Green | `#19B98C` | Success, correct, completed |
| `--color-white` White | `#FFFFFF` | Cards and content surfaces |
| `--color-bg` Background | `#F7F5FC` | Light page background (teacher, content areas) |
| `--color-text` Text Dark | `#333344` | Primary text |
| `--color-text-muted` Text Muted | `#777788` | Secondary text |

### C.2 Contrast audit (WCAG 2.1, computed)

| Pair | Ratio | Verdict |
|---|---:|---|
| White on Primary Purple | 6.15 | ✅ AA |
| White on Deep Violet | 7.77 | ✅ AAA |
| **Text Dark on Yellow** | 8.03 | ✅ AAA — use dark text on yellow |
| **White on Yellow** | 1.54 | ❌ never |
| Text Dark on White / on Background | 12.37 / 11.44 | ✅ |
| Yellow on Deep Violet | 5.04 | ✅ AA (yellow text/icons on violet OK) |
| Yellow on Primary Purple | 3.99 | ⚠ large text/graphics only |
| White on Coral | 3.23 | ⚠ large/bold text only (≥ 18.66 px bold) |
| White on Blue | 3.32 | ⚠ large/bold text only |
| White on Green | 2.51 | ❌ never for text |
| Text Dark on Green | 4.92 | ✅ AA |
| Text Muted on White | 4.39 | ⚠ just below AA for small text |
| Text Muted on Background | 4.06 | ⚠ below AA for small text |
| Text Dark on Coral / Blue | 3.83 / 3.73 | ⚠ large text only |

**Consequences (the palette is kept; these are usage rules plus derived tokens):**
1. **Yellow buttons use Text Dark**, never white text.
2. **Green filled surfaces use Text Dark** (or white *icon + dark text* chips on light tints); green is never a background for white text.
3. **Coral and Blue filled buttons** are student-only, use **bold ≥ 18.66 px white text** (passes the 3:1 large-text threshold), and are accompanied by an icon. For small text or teacher UI, use the **Ink** variants below.
4. **Text Muted** is for non-essential secondary text ≥ 16 px or large text; for small captions use `--color-text-muted-strong`.

### C.3 Derived tokens (proposed; extend, do not replace, the palette)

| Token | Hex | Derivation / purpose | Contrast |
|---|---|---|---|
| `--color-primary-ink` | `#8A1597` | Darker purple for text/links on light | 7.97 on white |
| `--color-coral-ink` | `#C93636` | Error text/borders on light | 5.17 on white |
| `--color-blue-ink` | `#2468BD` | Info links/text on light | 5.54 on white |
| `--color-green-ink` | `#0B7D5D` | Success text/icons on light | 5.11 on white |
| `--color-yellow-ink` | `#8A6100` | Warning text on light | 5.54 on white |
| `--color-text-muted-strong` | `#6B6B7D` | AA-safe muted text | 5.22 on white / 4.83 on bg |
| `--tint-primary` | `#F6E6F8` | Soft purple surface | Dark text 10.36 |
| `--tint-violet` | `#EDE5FA` | Soft violet surface | 10.12 |
| `--tint-yellow` | `#FFF4CC` | Highlight/hint surface | 11.23 |
| `--tint-coral` | `#FDE8E8` | Error surface | 10.53 |
| `--tint-blue` | `#E6F0FD` | Info surface | 10.75 |
| `--tint-green` | `#DDF5EE` | Success surface | 10.82 |
| `--color-border` | `#E4DFF0` | Neutral borders | — |
| `--color-overlay` | `rgba(51,51,68,.55)` | Modal scrim | — |

### C.4 Semantic and component colour mapping

| Semantic | Fill / surface | Text / icon | Border | Used for |
|---|---|---|---|---|
| Brand / primary action (teacher) | Primary Purple | White | — | Primary buttons, active nav |
| Primary action (student on purple) | Yellow | Text Dark | — | Main CTA (Play, Submit) |
| Secondary action | Blue (student) / white + purple border (teacher) | White bold / Primary Ink | Blue-ink | Secondary actions |
| **Success / correct / completed** | Green (large shapes) or `tint-green` | Text Dark or Green Ink + ✓ icon | Green | Correct feedback, completed chips, progress |
| **Error / incorrect** | Coral (student feedback card) or `tint-coral` | Coral Ink + ✕/↺ icon | Coral | Incorrect feedback, form errors |
| Info / hint | `tint-yellow` | Text Dark + 💡-style icon | Yellow | Hint popup |
| Warning | `tint-yellow` | Yellow Ink | Yellow | Teacher warnings (e.g. editing attempted question) |
| Locked / disabled | `#EDEBF2` | Text Muted Strong + lock icon | Border | Locked levels, disabled buttons |
| Focus ring | — | — | Deep Violet 3 px + white 2 px offset | All interactive elements |

### C.5 Backgrounds, surfaces, text, borders

| Layer | Student | Teacher |
|---|---|---|
| Page canvas | **Primary Purple** `#A51BB4`, flat. Optional faint decorative shapes at ≤ 10 % opacity in Deep Violet. A Deep Violet band may anchor the bottom. **No gradients.** | Background `#F7F5FC` |
| Content surface | White panels, radius 24–32 px, soft shadow | White cards, radius 12–16 px, 1 px border + very light shadow |
| Gameplay surface | Large white "play board" panel on purple canvas so cards stay readable | n/a (preview uses same board inside a card) |
| Text | Text Dark on white; White on purple/violet | Text Dark / Text Muted Strong |
| Borders | `--color-border` 2 px on cards, 3 px on answer slots | `--color-border` 1 px |
| Shadows | `0 6px 0 rgba(51,51,68,.12)` "sticker" offset or `0 8px 24px rgba(51,51,68,.12)` — single soft layer only | `0 1px 2px rgba(51,51,68,.08)` |

### C.6 Colour usage discipline
- **One accent per component.** Do not use more than two accent colours on a single screen region except the Dashboard menu tiles, where each tile owns one accent (Play → Yellow, Levels → Blue, My Progress → Green, Leaderboard → Coral/Primary). Even there, tile surfaces stay white.
- Colour never carries meaning alone: pair with an icon and a text label (✓ Benar / ✕ Belum tepat / 🔒 Terkunci).
- Teacher UI uses **Primary Purple** as its single accent plus semantic colours for status.
- No decorative gradients, glass effects, neon glows, or text shadows.

### C.7 Token implementation notes
Define as CSS variables in `globals.css` and map into Tailwind theme (`colors.brand.*`, `colors.tint.*`). shadcn/ui tokens (`--primary`, `--destructive`, etc.) map as: primary → `#A51BB4`, destructive → `#C93636`, ring → `#6827C7`, background → `#F7F5FC`, foreground → `#333344`, muted-foreground → `#6B6B7D`.

---

## D. Student Interface

> **The most important part of the design.** The student experience is **playful, colourful, friendly, touch-first**, and must **never resemble an admin panel**. There is **no sidebar**. The dashboard is a **navigation hub made of large visual cards**, and **gameplay is the hero experience** — decoration serves it, never competes with it.

### D.1 Student shell (applies to every student page)

- **Canvas:** flat Primary Purple with sparse flat shapes.
- **Header** (sticky, 72 px desktop / 64 px mobile): `MONSAKUN` wordmark (Fredoka 700, white; simple text logo with a small star sticker — an original logo, not derived from KidoTV) left; right: round white icon buttons — **Profile** (opens D.3 sheet/page) and a **Home** button on inner pages. No hamburger, no sidebar.
- **Content:** centred container, max width 1120 px, white rounded panels on the purple canvas.
- **Back navigation:** a large rounded **← Kembali** button at the top-left of the content (not breadcrumbs).
- **Footer:** none on game pages; optional slim footer on landing.
- **Feedback overlays:** centred modal cards (Hint, Result), 28 px radius.
- Student routes (from PLAN §14): `/join`, `/student/dashboard`, `/student/levels`, `/student/play/[questionId]`, `/student/results/[attemptId]`, `/student/progress`, `/student/leaderboard`. Profile may be a sheet from the header or `/student/profile` (K-01).

### D.2 Page 1 — Student Dashboard (`/student/dashboard`)

Central hub. Structure (desktop ≥ 1024 px):

```
┌────────────────────────────────────────────────────────────────────┐
│ ★ MONSAKUN                                       (🏠)  (👤 Dimas)  │  Header (purple canvas)
├────────────────────────────────────────────────────────────────────┤
│  Halo, Dimas! 👋                         ☁️    ⭐      🌼         │  Welcome (white text on purple)
│  Kelas A                        "Ayo susun soal cerita hari ini!"  │  + classroom info chip
│                                                                    │
│ ┌──────────┬──────────────────────────────────────────────────┐    │
│ │ LANJUT   │ Level 2 • Soal 4 dari 10      ▓▓▓▓░░░░░  3/10    │    │  "Continue Playing" strip
│ │ MAIN     │ Dasar Perkalian & Pembagian        [ ▶ Lanjut ]  │    │  (yellow label + white strip)
│ └──────────┴──────────────────────────────────────────────────┘    │
│ ┌────────────────────────────────────────────────────────────┐    │
│ │ ┌───────────────────────┐   ┌───────────────────────┐     │    │  White panel, 2×2 menu tiles
│ │ │ (⭐disc)  Main        │   │ (🔒disc)  Level       │     │    │
│ │ │ Susun soal cerita     │   │ Pilih tingkat belajar │     │    │
│ │ │ [   MAIN   ]          │   │ [  LIHAT LEVEL  ]     │     │    │
│ │ └───────────────────────┘   └───────────────────────┘     │    │
│ │ ┌───────────────────────┐   ┌───────────────────────┐     │    │
│ │ │ (🦋disc)  Progresku   │   │ (🏆disc)  Papan Skor  │     │    │
│ │ │ Lihat bintangmu       │   │ Lihat teman sekelas   │     │    │
│ │ │ [  LIHAT  ]           │   │ [  LIHAT  ]           │     │    │
│ │ └───────────────────────┘   └───────────────────────┘     │    │
│ └────────────────────────────────────────────────────────────┘    │
│   Progress summary row:  ⭐ 300 poin   ✅ 3 soal selesai   🎯 Level 2 │
│   (decorative stickers at edges: frog, apple, pencil)               │
└────────────────────────────────────────────────────────────────────┘
```

**Required elements (PLAN §13.6):** header with logo; student name/profile; welcome section; classroom info; main navigation cards; current progress; Continue Playing; decorative stickers.

| Block | Specification |
|---|---|
| Welcome | `h1` white; friendly one-line message (rotate a few static strings; no AI-generated text). Classroom chip: classroom name. |
| Continue Playing | Yellow label block (Text Dark, Fredoka 700) + white strip; shows the **next unfinished question** in the current accessible level, a mini progress bar (`done/total`), and a yellow **Lanjut** button. If nothing started: "Mulai Main!". If all levels complete: "Hebat! Semua level selesai" + button to My Progress. |
| Menu tiles (4) | White card inside a white rounded panel (as the reference), 2 × 2 grid ≥ 768 px, 1 column on mobile. Each tile: 96–120 px flat circular colour disc with a sticker/illustration, Fredoka `h3` title, one-line subtitle, pill button. Whole tile is the touch target (≥ 120 px tall). Hover/press per §F. |
| Progress summary | Three stat chips (points, completed questions, current level) — values from the database. |
| Stickers | 2–4 decorative stickers at the panel/page edges, `aria-hidden`, hidden below 480 px except one. |

**Empty/edge states:** no published levels → tile "Main" shows disabled style + "Guru belum membuka level" with a sleepy-moon sticker; Continue Playing strip hidden.

### D.3 Page 2 — Join Classroom (`/join`)

Two-step, single-purpose, one-hand-friendly.

```
Step 1 — Code                           Step 2 — Name (after code validates)
┌───────────────────────────┐           ┌───────────────────────────┐
│  ⭐ MONSAKUN               │           │  ✅ Kelas A                 │
│  Ayo masuk kelas!         │           │  Siapa namamu?             │
│  Masukkan kode kelas      │           │  [ Nama panggilan      ]   │
│  [ A B C 2 3 4 ]  (large) │           │  [ MASUK KELAS ]           │
│  [ LANJUT ]               │           │  ← Ganti kode              │
└───────────────────────────┘           └───────────────────────────┘
```
- White card centred on purple canvas, 3–5 stickers around (cloud, star, flower, rainbow).
- Code input: large, uppercase, letter-spaced, auto-trim, `inputmode="text"`, `autocapitalize="characters"`.
- Step 2 shows validated classroom information (classroom name, teacher) with a green ✓ chip.
- Errors: inline, coral ink + icon, friendly text ("Kode kelas tidak ditemukan. Cek lagi ya!").
- **Already in a classroom** (valid session): the page replaces the form with a card — "Kamu sudah di Kelas A" with **[Lanjut Main]** and **[Keluar dari kelas]** (confirmation dialog).
- Teacher entry link (small text) → `/login`.

### D.4 Page 3 — Student Profile / Identity (`/student/profile` or sheet)

White rounded sheet (K-01): large sticker avatar (decorative, derived from a chosen sticker is **not** in PLAN → fixed default sticker; K-02), student name, classroom name, "Bergabung sejak …", total points. Actions: **Keluar dari kelas** (outlined coral-ink button with confirmation dialog explaining progress is kept for the teacher but they will leave the class). No password/email fields exist anywhere.

### D.5 Page 4 — Level Selection (`/student/levels`)

A vertical or two-column **path of level cards** (not a table). Each **Level card** (white, 24 px radius):

| State | Appearance |
|---|---|
| **Completed** | Green-ink ✓ chip "Selesai", full progress bar, star-burst sticker |
| **Current / unlocked** | Yellow "Main" pill, progress bar `n/N`, subtle lift on hover |
| **Locked** | Greyed surface, 🔒 icon, "Selesaikan Level X dulu", non-interactive (focusable with `aria-disabled`, explanation announced) |

- Card content: level number badge, name, description (one line), progress `done/total`, state chip.
- Tapping an unlocked card opens a **question list** (grid of numbered round buttons, 1…N, following teacher's defined order). **Questions unlock sequentially:** Question 1 is unlocked by default; Question $k+1$ unlocks only after Question $k$ is completed (`is_completed = true`).
  - **Completed (✓ green):** Solved, displays best score, replayable at any time.
  - **Current / Unlocked (active highlight):** First uncompleted question, ready to play.
  - **Locked (🔒 greyed):** Disabled and non-interactive until previous question is completed. Tapping gives a gentle shake + toast (*"Selesaikan soal sebelumnya dulu, ya!"*).
- Empty: no published levels → sticker empty state.
- Level unlocking plays the animation in §G.

### D.6 Page 5 — MONSAKUN Gameplay (`/student/play/[questionId]`) — **hero screen**

**Layout principle:** an uncluttered white **play board** on the purple canvas. Maximum 2 small stickers at the outer corners. No menu tiles, no sidebar.

Desktop / tablet landscape:

```
┌──────────────────────────────────────────────────────────────────┐
│ ← Kembali        Level 2 • Soal 3/10            ⭐ 300   (👤)     │ slim header
├──────────────────────────────────────────────────────────────────┤
│ ┌── PLAY BOARD (white) ───────────────────────────────────────┐ │
│ │  Susun 3 kartu menjadi soal cerita yang cocok dengan rumus   │ │ instruction (question)
│ │              6  ×  3  =  ?                                   │ │ operation (large)
│ │ ─────────────────────────────────────────────────────────── │ │
│ │  JAWABANMU                                                   │ │
│ │  ┌──────────┐  ┌──────────┐  ┌──────────┐                   │ │ answer slots (dashed 3px)
│ │  │ ① Kartu  │  │ ②        │  │ ③        │   [ 🗑 Kosongkan ] │ │ count = required_slots
│ │  └──────────┘  └──────────┘  └──────────┘                   │ │
│ │ ─────────────────────────────────────────────────────────── │ │
│ │  KARTU CERITA                                                │ │
│ │  ┌───────────────┐ ┌───────────────┐ ┌───────────────┐      │ │ card pool (wrap grid)
│ │  │ Di kelas ada  │ │ Setiap baris  │ │ Berapa jumlah │ ...  │ │
│ │  └───────────────┘ └───────────────┘ └───────────────┘      │ │
│ │                                                              │ │
│ │  [ 💡 Petunjuk ]  (only after 1st wrong & hint exists)        │ │
│ │                                   [   ✓ KIRIM JAWABAN   ]    │ │ submit (disabled until full)
│ └──────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────┘
```

**Mobile portrait:** single column — instruction → operation → slots (stacked vertically, numbered) → card pool → sticky bottom action bar (Hint • Kosongkan • Kirim). Slots are stacked top-to-bottom so reading order = sentence order.

**Specification:**
- **Instruction & operation** use `question` and `operation` tokens. Slot numbers (① ② ③ ④…) show reading order.
- **Slots:** fixed **3 answer slots** (`required_slots = 3`, numbered ① ② ③). Empty slot = dashed border + ordinal number + "Taruh kartu di sini". Filled slot = card inside, with a small ✕ remove button (≥ 44 px hit area).
- **Cards:** **5 to 7 sentence cards** in the card pool. White surface, 2 px border, 16 px radius, `card-text`, a grab-handle icon, min height 72 px, full text visible (wrap). Card colours stay neutral (white/`tint-violet`); cards are **not** colour-coded by correctness. Card identity letters (A–G) are **not displayed** to students (they would encourage guessing by letter).
- **Interactions:**
  1. Drag a card from pool to a slot; drop on an occupied slot **swaps** (the displaced card returns to the first free slot or the pool).
  2. Drag between slots to reorder; drag a slot card back to the pool to remove.
  3. **Tap alternative:** tap a pool card → it fills the first empty slot; tap a slot's ✕ → returns it. Keyboard: Space/Enter to pick up, arrows to move, Enter to drop, Esc to cancel (dnd-kit keyboard sensor with announcements).
  4. **Kosongkan** clears all slots (no confirmation; fully reversible by re-arranging).
- **Submit:** disabled (grey, with helper text "Isi semua kotak dulu") until every slot is filled; shows loading state while the server validates; guard against double-tap (button disabled while pending; idempotency key is sent — see `database-schema.md`).
- **Server owns correctness.** Client never knows the answer; no client-side "pre-check".
- **Decoration:** at most two small stickers outside the board; none inside the board.
- **Timer:** none shown (no mandatory timer).

**Hint button rules (UI):**
| Condition | Button |
|---|---|
| No attempts yet | Hidden |
| ≥ 1 incorrect attempt **and** question has hint | Visible ("💡 Petunjuk"), blue secondary pill, stays visible on later attempts |
| Question has no hint | Always hidden |
| Student already completed question (replay) | Visible only after an incorrect replay attempt, same rule |

### D.7 Page 6 — Hint Popup

Centred modal card (max 520 px), `tint-yellow` header strip with a lightbulb icon and the title "Petunjuk". Body: hint text in `body-lg`. Single large **Mengerti** button closes it (also ✕, Esc, tapping scrim). Focus is trapped and returned to the Hint button on close. It never auto-opens, never shows the answer, and never shows points. Opening is recorded server-side for history only (no scoring effect). Enter transition: scale/fade 160 ms.

### D.8 Page 7 — Correct Answer Feedback

Overlay/result card (green accent) after server confirms:
- Icon + text: ✓ "Benar! Hebat!" with a happy sticker (star burst/balloon, flat).
- **Points:** first completion → "+100 poin" count-up animation; replay → "Kamu sudah menyelesaikan soal ini (poin tidak bertambah)" with neutral styling.
- Actions: **[Soal berikutnya]** (primary, yellow), **[Kembali ke level]** (secondary).
- If this completed the level: transitions to the Level Complete state (celebration + "Level berikutnya terbuka!" + button) — see §G.7.

### D.9 Page 8 — Incorrect Answer Feedback

Gentle, non-punishing: coral-tint card, icon ↺ + text "Belum tepat. Coba lagi ya!", soft cloud/bunny sticker, small shake of the slots (≤ 300 ms, disabled under reduced motion). **Cards stay where the student placed them** so they can adjust. Actions: **[Coba lagi]** (primary) and, if a hint exists, **[💡 Petunjuk]** (now visible). Never shows how many attempts, never says "wrong answer" harshly, never reveals the correct order or which slot is wrong (the server returns only correct/incorrect).

### D.10 Page 9 — Question Result (`/student/results/[attemptId]`)

Full-page version of the result (also used when returning later from history): result state, points earned for that attempt (+100 or 0 with reason), the student's arrangement displayed as a read-only story (their own submitted sentences in order), and navigation: next question / back to level / dashboard. For incorrect attempts it shows retry. It never displays the correct sequence (OD-11).

### D.11 Page 10 — Student Progress (`/student/progress`)

White panel sections, large numbers and icons, **no charts beyond progress bars**:
1. **Summary row:** total points, completed questions, current level, completed levels (`n/N`).
2. **Levels list:** each level with a progress bar and chip.
3. **Questions status grid** per level: numbered round buttons with status icon (not started / attempted / completed).
4. **My Play History:** reverse-chronological list — question label, ✓/✕ icon + text, time, "+100" or "—". Paginated ("Lihat lebih banyak").
All values come from the database (no mock data).

### D.12 Page 11 — Classroom Leaderboard (`/student/leaderboard`)

Friendly podium + list:
- **Top 3** shown on a flat podium (gold-yellow / violet / coral discs with rank numbers — rank also written as text).
- Below: ranked list rows: rank, name, points, completed questions. The **current student's row is highlighted** and, if not in the visible range, pinned at the bottom ("Kamu: #12").
- Scope label: "Papan skor Kelas A". Equal ranks share the rank number (OD-23). No other classroom is ever accessible. Empty: "Belum ada skor. Jadilah yang pertama!" + sticker.

### D.13 Student copy tone and language
Short sentences, concrete verbs, encouraging, no sarcasm, no negative labels ("Salah" is avoided in favour of "Belum tepat"). UI language is **OD-17**; Indonesian strings above are illustrative.

---

## E. Teacher Interface

> Clean, structured, efficient, data-oriented. **Sidebar + top header + breadcrumb + content area.** Same brand colours, calmer.

### E.1 Teacher shell

```
┌───────────┬──────────────────────────────────────────────────────┐
│ ★ MONSAKUN│  Breadcrumb: Kelas › Kelas A › Level             (👤 ▾) │  Top header (64 px): page title,
│           │  ───────────────────────────────────────────────────  │  profile menu (logout)
│ Dashboard │                                                        │
│ Kelas     │   MAIN CONTENT (max 1280 px, 24–32 px padding)         │
│ Bank Soal │                                                        │
│           │                                                        │
│           │                                                        │
└───────────┴──────────────────────────────────────────────────────┘
```
- **Sidebar** (256 px, collapsible to 72 px icons-only; off-canvas drawer < 1024 px): white surface, Primary Purple active item (tint background + purple ink text + left indicator), Lucide icons.
- **Primary nav:** **Dashboard · Kelas · Bank Soal** (isi menu disesuaikan dengan prototype). Pengelolaan level dan penambahan soal ke level tetap dilakukan di dalam **Kelas → Detail Kelas → Level → Detail Level**. Classroom-specific sub-navigation (Overview, Students, Levels, Progress, Leaderboard) appears as **tabs inside Classroom Detail**, not as extra top-level items.
- **Breadcrumb** on all pages deeper than a top-level page.
- Companion sans-serif (Inter) for tables/forms; Fredoka for page titles only.
- Minimal stickers: login, register, and empty states only.
- Student-only visuals (large menu tiles, yellow CTAs on purple, sticker discs, podium) **must not** appear in the teacher interface.

### E.2 Page 1 — Teacher Dashboard (`/teacher/dashboard`)
Simple summary (no analytics dashboard):
- Stat cards: number of classrooms, total active students, published levels, custom questions.
- **My classrooms** card list (name, code with copy button, students count, a thin overall-completion bar).
- Quick actions: **New classroom** (or open an existing classroom to manage levels and questions).
- Empty state (no classroom yet): sticker + "Buat kelas pertamamu" button.

### E.3 Page 2 — Classroom Management (`/teacher/classrooms`)
Table or card grid (toggle optional): Name, Code (monospace + copy), Students, Levels (published/total), Status badge, actions menu (Open, Edit, Archive). **Create classroom** dialog (React Hook Form + Zod): name, description (no grade level 4/5/6 field). After creation, the generated code is shown prominently with Copy. Statuses per OD-02.

### E.4 Page 3 — Classroom Detail (`/teacher/classrooms/[id]`)
Header card: name, description, **classroom code** (large, copy, with a "how students join" helper), status. Tabs: **Overview · Students · Levels · Progress · Leaderboard**. Overview: counts and the level list summary with publication status.

### E.5 Page 4 — Student Management (`/teacher/classrooms/[id]/students`)
Data table: Name, Joined date, Points, Completed questions, Last activity, Status; row actions: **View progress**, **Remove from classroom** (confirm dialog explaining that history is kept). Search by name; empty state ("Belum ada siswa. Bagikan kode kelas ___"). Duplicate names are shown with join date for disambiguation. Further actions → OD-03.

### E.6 Page 5 — Level Management (`/teacher/classrooms/[id]/levels` and `/teacher/classrooms/[id]/levels/[levelId]`)
- **List (Max 5 fixed levels):** displays the classroom's levels (Level 1 to Level 5, ordered sequentially). Each row shows level number, fixed title & reasoning description, question count (`n/10`, min 3 to publish), status (Draft/Published), and actions.
  - **Add Level button:** opens a picker showing the **next available sequential level** (Level 1 first, then Level 2, …, up to Level 5). Title and description are read-only / auto-filled from the database template (`level_templates`).
  - Publish toggle validates that the level has **3 to 10 questions** before allowing `published`.
- **Level detail (`/teacher/classrooms/[id]/levels/[levelId]`):**
  - Displays the fixed level title and mathematical reasoning description.
  - **Questions in this level (3–10 questions):** orderable list (question text excerpt, operation, source badge `Bawaan` / `Custom`, hint indicator, actions: Preview, Edit, Remove).
  - **Add question** actions inside the level menu:
    1. **"Pilih Soal Bawaan"** — opens a picker showing default questions matching this `level_number` (1–5), with Preview and Add to Level.
    2. **"Buat Soal Baru"** — opens the Custom Question Editor directly within this level's context.
- Note shown: "Siswa menyelesaikan level dan soal sesuai urutan ini."
- Warnings when modifying a level that students already progressed in (OD-09, OD-21, OD-22).

### E.7 Page 6 — Custom Question Editor (within Level Detail: `/teacher/classrooms/[id]/levels/[levelId]/questions/new` & `.../edit`)
Two-column on desktop: form left, **live preview** right (collapsible tab on tablet). Uses the exact previous editor layout, scoped to the current level:

Form sections:
1. **Level Context (locked):** displays the active level (`Level 1`–`Level 5`) and its mathematical reasoning rule so the teacher crafts a matching question.
2. **Basics:** operation/target expression (`operation_expression`), instruction text.
3. **Slots (fixed 3):** `required_slots` is fixed at **3 slots** (read-only indicator: "3 Slot Jawaban Wajib").
4. **Cards (5–7 options):** dynamic list (add/remove/reorder) with auto-assigned code (`A`, `B`, `C`…) + content text. Validated to **minimum 5 and maximum 7 cards** (3 correct + 2–4 distractors).
5. **Correct sequences:** repeatable builder. Each sequence = ordered selects/slots of **3 positions** picking from card codes; **Add alternative sequence** / remove; inline validation (no duplicates inside a sequence, length = 3, at least one sequence, duplicate-sequence warning).
6. **Hint (optional, single):** one textarea, helper text: "Beri petunjuk tanpa menyebut urutan jawaban. Muncul setelah siswa salah sekali." No "add another hint" control exists.
Buttons: Save to Level, Save & Preview, Cancel. Edits to a copied default question show a "Salinan Soal Bawaan" badge (informational). Editing a question already attempted by students shows a warning (OD-21).

### E.9 Page 8 — Question Preview (modal/page)
Renders the **exact student gameplay board** (shared component) inside a white card within the teacher shell, in a "Preview mode": teacher can arrange and Submit to see feedback without saving attempts; an **Answer key** collapsible panel (teacher-only, clearly labelled) lists the accepted sequences using card text; the hint is shown via the same button rules, plus a teacher shortcut to view it. No data is written in preview mode.

### E.10 Page 9 — Student Progress (`/teacher/classrooms/[id]/progress` and per-student drawer/page)
- **Classroom view:** table of students × levels with compact completion cells (`done/total` + small bar) and a summary column (points, completed). Sortable; search.
- **Student detail:** header (name, joined, points, completed), **level completion list**, **question status list**, and **basic attempt history** table (question, time, result ✓/✕ with text, hint viewed yes/no). No charts beyond progress bars; no export in MVP.

### E.11 Page 10 — Classroom Leaderboard (`/teacher/classrooms/[id]/leaderboard`)
Plain ranked data table: Rank, Name, Points, Completed, Incorrect attempts, (last completion time). Same ordering rules as the student leaderboard. Notes under the table explain tie-breaking.

### E.12 Login / Register (`/login`, `/register`)
Centred white card on `#F7F5FC` (or Primary Purple canvas with white card — shared with landing for brand continuity). Fields: email, password (+ confirm on register). One decorative sticker. Error and loading states per §F.

### E.13 Landing page (`/`)
Brand hero on the purple canvas: headline, short explanation, two clear paths — **Saya Siswa** (→ `/join`, big yellow CTA) and **Saya Guru** (→ `/login`, secondary). 4–6 stickers, short "How it works" in three steps, no marketing sprawl.

---

## F. Component Design System

Base: shadcn/ui primitives restyled with MONSAKUN tokens. Two **density modes**: `student` (large, rounded, colourful) and `teacher` (compact, restrained). Components below list the variants; every interactive component implements the **state matrix** in F.15.

### F.1 Buttons

| Variant | Student | Teacher |
|---|---|---|
| Primary | Yellow `#FFC928`, Text Dark, 56 px high, pill radius, 4 px bottom "press" shadow `rgba(51,51,68,.2)` | Primary Purple, white text, 40 px, 10 px radius |
| Secondary | Blue fill + bold white ≥ 18.66 px + icon, or white with purple border | White, 1 px purple border, Primary Ink text |
| Success | Green fill + Text Dark | Green Ink outline |
| Danger | Coral fill + bold white + icon (large only) | Coral Ink outline / solid `#C93636` + white |
| Ghost / text | Underlined link style | Ghost with hover tint |
| Icon button | 48 px circle, white, coloured icon (header) | 36 px square, ghost |

Sizes: student `lg` 56 px (default), `md` 48 px (minimum); teacher `md` 40 px, `sm` 32 px. Always icon + label for primary student actions.

### F.2 Cards
- **Student card:** white, radius 24–32 px, 2 px `--color-border`, offset sticker shadow; optional coloured disc illustration.
- **Teacher card:** white, radius 12–16 px, 1 px border, subtle shadow; header/body/footer slots.
- **Stat card (teacher):** label, big number (`score` token), optional delta-free caption (no trend charts).

### F.3 Navigation
- **Student:** header only (logo, Home, Profile) + in-page back button + dashboard tiles. **No sidebar, no tab bars, no hamburger menus.**
- **Teacher:** sidebar (E.1), top header, breadcrumbs, in-page tabs (Classroom Detail).

### F.4 Inputs
- **Student inputs:** 56 px high, 18 px text, 2 px border, radius 16 px; code input extra-large, letter-spaced.
- **Teacher inputs:** 40 px high, 14–15 px text, 1 px border, radius 10 px, label above, helper/error text below.
- All via React Hook Form + Zod; errors show icon + text and `aria-describedby`.

### F.5 Dialogs and modals
- **Dialog (teacher):** shadcn Dialog/AlertDialog, 480–640 px, title, body, footer actions (primary right). Destructive confirms name the object.
- **Student modals:** Hint, Result, Leave-classroom confirm; 28 px radius, large buttons, scrim `--color-overlay`; focus trapped; Esc and scrim close except the Result modal (explicit buttons).
- **Drawer/sheet:** predefined-question picker, student detail (teacher), profile (student, mobile).

### F.6 Tables (teacher)
Companion sans 14 px, 44 px row height (compact 36), sticky header, zebra off (use row hover tint), sortable headers with text indicator, empty state row, pagination footer (page size 10/25/50), horizontal scroll on narrow screens with a sticky first column. Tables are **not used** on student pages (lists/cards instead).

### F.7 Badges and chips
Pill, 12–14 px bold: `Draft`, `Published`, `Locked`, `Unlocked`, `Completed`, `Predefined copy`, `Custom`, `Has hint`, grade badge. Each = tint background + ink text + icon (never colour alone).

### F.8 Progress bars
Rounded track `#EDEBF2`, 12 px (student) / 8 px (teacher); fill Green for completion, Blue/Primary for in-progress; numeric label always adjacent (`3/10`). `role="progressbar"` with `aria-valuenow/max`. Fill animates over 400 ms (§G).

### F.9 Classroom card (teacher)
Name (h3), grade badge, description (2-line clamp), code chip with copy, counts (students, levels), status badge, actions menu. Click opens Classroom Detail.

### F.10 Level card
- **Student:** see D.5 (Completed / Current / Locked).
- **Teacher:** row/card with drag handle, order number, name, question count, Draft/Published toggle, actions.

### F.11 Question card
- **Teacher list item:** operation (monospace/tabular), instruction excerpt, slots × cards counts, source badge, hint indicator, actions.
- **Student question button:** numbered round (56 px) with status ring/icon (not started / attempted / completed).

### F.12 Sentence cards and answer slots (core gameplay components)

**SentenceCard states:**

| State | Appearance |
|---|---|
| Default (in pool) | White, 2 px border, handle icon |
| Hover | Border → Primary Purple, lift 2 px |
| Active / pressed | Scale 0.98, border Deep Violet |
| Dragging (overlay) | Slight rotation (≤ 2°), larger soft shadow, 90 % opacity, cursor `grabbing`; origin position shows a dashed ghost |
| Placed (in slot) | `tint-violet` surface, small ✕ remove button |
| Disabled (during submit) | 60 % opacity, no pointer events, `aria-disabled` |
| Focus (keyboard) | Deep Violet 3 px ring |

**AnswerSlot states:**

| State | Appearance |
|---|---|
| Empty | Dashed 3 px border, ordinal number, placeholder text |
| Hover/drag-over valid | Border Primary Purple, `tint-primary` fill, slot grows 4 % |
| Filled | Solid border, contains SentenceCard |
| Success (after correct) | Border + ✓ icon in Green; brief pulse |
| Error (after incorrect) | Coral Ink border + ↺ icon; short shake; **all slots** get the same treatment (server does not say which slot is wrong) |
| Disabled | Locked during submission |

### F.13 Hint popup
See D.7. States: hidden trigger → visible trigger → open (enter/exit transitions) → closed. Loading state while the hint is fetched (spinner, ≤ 1 s expected). Error state: "Petunjuk tidak bisa dimuat. Coba lagi." with Retry.

### F.14 Feedback components
- **FeedbackCard** (`correct | incorrect | replay`), **PointsBadge** (+100), **LevelCompleteCard**, **UnlockBanner**, **Toast** (teacher actions: saved, copied, error).
- Always icon + text; sticker optional (student only).

### F.15 State matrix (all interactive components)

| State | Visual rule |
|---|---|
| **Default** | Base tokens |
| **Hover** (pointer only) | Student: lift 2 px + brighter shadow; Teacher: tint background |
| **Focus-visible** | 3 px Deep Violet ring + 2 px white offset, never removed |
| **Active/pressed** | Student buttons translate down 3 px (shadow shrinks); teacher: darker fill |
| **Disabled** | `#EDEBF2` surface, Text Muted Strong, no shadow, `aria-disabled`; reason shown as helper text where non-obvious |
| **Loading** | Inline spinner replacing icon, label kept, control disabled, `aria-busy` |
| **Success** | Green ✓ icon + text; transient (2–3 s) for toasts, persistent for result cards |
| **Error** | Coral Ink border/text + ✕ icon + message text |

### F.16 Leaderboard components
- **Podium** (student): 3 columns of different heights, flat discs.
- **RankRow:** rank (text), name, points, completed; highlighted own row (student); compact table row (teacher).
- **ScopeLabel:** "Papan skor <classroom name>".
- Empty/Loading skeletons (flat grey rounded bars, no shimmer gradient — use opacity pulse).

### F.17 Empty, loading, and error patterns
- **Empty:** one sticker (flat) + one-line explanation + one action. Used for: no classrooms, no students, no levels, no questions in level, no published levels (student), empty leaderboard, empty history.
- **Loading:** skeleton blocks in teacher UI; bouncing sticker in student UI; never a blank screen.
- **Error:** inline message + Retry; student errors use friendly text; 403/404 for forbidden classroom shows a neutral "Halaman tidak ditemukan".

---

## G. Animation

Library: **Motion** for UI transitions and feedback; **dnd-kit** for drag-and-drop (its sensors, collision detection, and `DragOverlay`). All animation must be **brief, interruptible, and never block input**. Respect `prefers-reduced-motion` (replace movement with instant state change or a simple opacity fade).

| # | Interaction | Spec |
|---|---|---|
| G.1 | **Hover interactions** | Student cards/tiles: translateY −2 px + shadow, 120 ms ease-out. Teacher rows: background tint only. |
| G.2 | **Button feedback** | Press: translateY +3 px / scale 0.98, 80 ms; release spring (stiffness 500, damping 30). Loading: spinner fade-in 100 ms. |
| G.3 | **Page transitions** | Student: 200 ms fade + 8 px upward slide for the content panel; header stays mounted. Teacher: 120 ms fade only. Never animate the gameplay board's layout on question change beyond a 150 ms crossfade. |
| G.4 | **Modal transitions** | Scrim fade 150 ms; dialog scale 0.96 → 1 + fade, 160 ms; exit 120 ms. Student hint modal identical. |
| G.5 | **Drag-and-drop** | Pick-up: card lifts (scale 1.03, shadow, ≤ 2° tilt) within 100 ms. Over a valid slot: slot highlights. Drop: layout transition 150–200 ms to the slot (Motion `layout`). Invalid drop: return to origin with 200 ms ease. Keyboard drag mirrors states and announces positions (`aria-live`). Use a small activation distance (≈ 6 px) / short touch delay (≈ 120 ms) so scrolling is not hijacked. |
| G.6 | **Correct feedback** | Slots flash green with ✓ (250 ms); result card springs in (≈ 300 ms); a flat sticker bounces once. ≤ 800 ms total before buttons are interactive. |
| G.7 | **Incorrect feedback** | Horizontal shake of the slot group, 3 oscillations ≤ 300 ms, amplitude 6 px; card appears with a soft fade. No sound required. Cards stay in place. |
| G.8 | **Level unlocking** | On the Levels page, the newly unlocked card: lock icon "pops open" (rotate + scale 300 ms), card colour tint transitions locked → unlocked (250 ms), one star-burst sticker scale-in. Plays once per unlock (tracked locally via the level's unlocked state vs. last seen; no animation spam on reload). |
| G.9 | **Score animation** | "+100" floats up and fades (500 ms); total points count-up over 600 ms (integer steps, tabular numerals so the width does not jitter). No animation for replays (0 points) — only a static message. |
| G.10 | **Progress bar fill** | Width animates 400 ms ease-out when value changes. |
| G.11 | **Loading** | Bouncing/rotating sticker (1 s loop) or skeleton pulse; stops immediately when data arrives. |

**Guardrails:** no animation > 800 ms on the gameplay path; no looping decorative motion on the gameplay screen; no parallax; no sound is required (audio, if ever added, is a future decision); do not animate during active dragging beyond the dragged item.

---

## H. Responsive Behaviour

| Breakpoint | Student | Teacher |
|---|---|---|
| ≥ 1280 px (desktop) | Container 1120 px; 2 × 2 menu tiles; board with slots in a row | Sidebar expanded; tables full; editor two-column |
| 1024–1279 px | Same, slightly tighter padding | Sidebar expanded or collapsed |
| 768–1023 px (**tablet — priority**) | Same layout; larger tap targets (cards min 80 px high); slots in a row if they fit, else wrap | Sidebar → icon rail or drawer; tables scroll; editor preview becomes a tab |
| 480–767 px (large phone) | Menu tiles 1 column; slots stacked; sticky bottom action bar | Drawer nav; card lists instead of wide tables |
| < 480 px | One-column everything; decorative stickers reduced to ≤ 1; `display` text 36 px max | Usable but secondary |

Orientation: support landscape and portrait on tablets; the gameplay board must not require horizontal scrolling at 360 px width.

---

## I. Accessibility

- Contrast per §C.2–C.3; never white-on-yellow or white-on-green text.
- Status not by colour alone: icon + text on every state.
- Targets: student ≥ 48 × 48 px, with 8 px spacing; teacher ≥ 32 px.
- Drag-and-drop alternatives: tap-to-place and full keyboard support with live announcements ("Kartu 'Di kelas ada 12 siswa' ditempatkan di kotak 1").
- Visible focus ring on every interactive element; logical tab order; modals trap focus and restore it.
- Semantic structure: landmarks (`header`, `main`, `nav`), one `h1` per page, labelled inputs, `aria-live="polite"` for feedback, `role="progressbar"` for bars.
- Decorative stickers are `aria-hidden="true"` with empty alt text.
- `prefers-reduced-motion` respected; no flashing content.
- Simple reading level for students; avoid idioms.

---

## J. Design Guardrails (Do / Don't)

| ✅ Do | ❌ Don't |
|---|---|
| Use flat 2D stickers, solid fills | Use 3D renders, gloss, bevels, realistic mascots |
| Make gameplay the hero of the student UI | Fill the play screen with decoration |
| Keep the student UI sidebar-free with a dashboard hub | Reuse the teacher sidebar/table layout for students |
| Keep teacher UI calm, dense, tabular | Put student-style tiles, podiums, or heavy stickers in the teacher UI |
| Use Fredoka as primary; companion sans in teacher tables | Mix many typefaces |
| Use dark text on yellow/green | Put white text on yellow or green |
| Use one accent per component | Use every palette colour on one screen |
| Pair colour with icon + text | Rely on colour alone |
| Use solid colours | Add decorative gradients/glass/neon |
| Create an original logo and stickers | Copy KidoTV logo, characters, or layout |
| Render cards/slots from question data | Hardcode 3 slots / 5 cards |
| Show hint button only after first incorrect and only if a hint exists | Show hints automatically, or multiple hints, or penalise hints |
| Keep decorative elements `aria-hidden` | Make stickers interactive or speaking characters |

---

## K. Open Design Decisions

| ID | Topic | Note |
|---|---|---|
| K-01 | Student Profile as a separate page vs. header sheet | PLAN lists "Profile or session actions when needed"; either satisfies. Recommended: sheet on mobile, page on desktop. |
| K-02 | Student avatar (sticker selection) | Not in PLAN → **not included**; fixed default sticker only. |
| K-03 | Companion sans-serif choice | Inter proposed; confirm. |
| K-04 | Soft UI maximum for slots/cards in the editor | System imposes no fixed number (PRD BR-13); UI may set a generous soft limit for layout sanity — confirm. |
| K-05 | Question order within an unlocked level | **Decided:** Questions unlock sequentially. Question $k+1$ unlocks only after Question $k$ is completed. Completed questions remain replayable. |
| K-06 | Sound effects | Not in PLAN; excluded. |
| OD-17 / OD-24 | UI language; sticker asset provenance | See `PRD.md` §17. |

---

## L. Requirement Traceability

| PRD requirement | Design coverage |
|---|---|
| FR-020–029 (join, session, leave) | D.3, D.4 |
| FR-050–062 (gameplay) | D.5, D.6, F.12, G.5 |
| FR-070–079 (hint) | D.6 (rules), D.7, F.13 |
| FR-080–090 (attempts, scoring, progression) | D.8–D.10, G.8, G.9 |
| FR-100–105 (leaderboard) | D.12, E.11, F.16 |
| FR-110–113 (progress) | D.11, E.10 |
| FR-010–017 (classrooms) | E.3, E.4, E.5 |
| FR-030–036 (levels) | E.6 |
| FR-040–049 (questions) | E.7, E.8, E.9 |
| NFR-020–023 | §H, §I, §G |
| Student ≠ Teacher interface | D.1 vs E.1, §J |