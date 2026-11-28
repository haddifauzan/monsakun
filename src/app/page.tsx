import Link from "next/link";
import { Play, Sparkles } from "lucide-react";
import {
  BalloonSticker,
  CloudSticker,
  FlowerSticker,
  PencilSticker,
  RainbowSticker,
  StarSticker,
  SunSticker,
} from "@/components/common/kawaii-stickers";

const PATTERN_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="84" height="84" viewBox="0 0 84 84" fill="none">
    <path d="M18 12V22M13 17H23" stroke="white" stroke-opacity="0.09" stroke-width="2" stroke-linecap="round"/>
    <circle cx="60" cy="20" r="5" stroke="white" stroke-opacity="0.09" stroke-width="2"/>
    <rect x="54" y="54" width="11" height="11" rx="3" transform="rotate(15 54 54)" stroke="white" stroke-opacity="0.09" stroke-width="2"/>
    <path d="M20 58V66M16 62H24" stroke="white" stroke-opacity="0.07" stroke-width="2" stroke-linecap="round"/>
  </svg>`
);

export default function LandingPage() {
  return (
    <div
      className="min-h-screen flex flex-col justify-between text-white selection:bg-[#FFC928] selection:text-[#333344]"
      style={{
        backgroundImage: `url("data:image/svg+xml,${PATTERN_SVG}"), linear-gradient(180deg, #9B17AC 0%, #6827C7 55%, #438FE8 100%)`,
      }}
    >
      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 sm:px-10 h-16 sm:h-20 flex items-center justify-between shrink-0">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 group focus:outline-none"
        >
          <StarSticker className="w-8 h-8 transition-transform duration-200 group-hover:scale-110" />
          <span className="font-bold text-2xl tracking-wide text-white">
            MONSAKUN
          </span>
        </Link>

        <nav className="flex items-center gap-3">
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-full bg-[#6827C7]/90 hover:bg-[#591EB0] px-5 py-2 text-sm sm:text-base font-semibold text-white transition-colors"
          >
            Masuk Guru
          </Link>
          <Link
            href="/join"
            className="inline-flex items-center justify-center rounded-full bg-[#FFC928] hover:bg-[#FFD34E] px-5 py-2 text-sm sm:text-base font-bold text-[#333344] shadow-[0_3px_0_#D9A400] active:translate-y-0.5 active:shadow-none transition-all"
          >
            Gabung Kelas
          </Link>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 sm:px-10 pb-8 pt-2">
        {/* Hero Section */}
        <section className="relative w-full max-w-6xl mx-auto text-center py-4 sm:py-6">
          {/* Decorative Kawaii Stickers (Hero Edges) */}
          <CloudSticker className="hidden sm:block absolute left-8 md:left-20 top-8 w-12 h-12 -rotate-6 pointer-events-none" />
          <SunSticker className="hidden sm:block absolute right-8 md:right-20 top-4 w-14 h-14 rotate-6 pointer-events-none" />
          <FlowerSticker className="hidden sm:block absolute left-14 md:left-28 bottom-2 w-12 h-12 -rotate-6 pointer-events-none" />
          <RainbowSticker className="hidden sm:block absolute right-14 md:right-28 bottom-2 w-12 h-12 rotate-6 pointer-events-none" />

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-bold leading-[1.1] tracking-tight text-white max-w-3xl mx-auto">
            Susun Kartu, Buat Soal Cerita Matematika!
          </h1>

          {/* Subtitle */}
          <p className="mt-3.5 text-base sm:text-lg text-white/90 max-w-2xl mx-auto leading-relaxed font-normal">
            Belajar penalaran matematika jadi seru dengan menyusun kartu kalimat
            menjadi soal cerita yang tepat. Tanpa password untuk siswa, mudah
            dikelola oleh guru.
          </p>

          {/* Primary CTA */}
          <div className="mt-6 flex justify-center">
            <Link
              href="/join"
              className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#FFC928] hover:bg-[#FFD34E] px-9 py-3 text-lg font-bold text-[#333344] shadow-[0_4px_0_#D9A400] active:translate-y-0.5 active:shadow-none transition-all"
            >
              <Play className="w-5 h-5 fill-[#333344]" />
              <span>Mulai</span>
            </Link>
          </div>
        </section>

        {/* How It Works White Card Panel */}
        <section className="w-full max-w-6xl mx-auto mt-4 bg-white text-[#333344] rounded-[28px] p-6 sm:p-8 shadow-xl">
          <h2 className="text-center text-xl sm:text-2xl font-bold text-[#333344] mb-5">
            Cara Bermain MONSAKUN
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Step 1 */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-[#FFC928] flex items-center justify-center mb-3.5">
                <PencilSticker className="w-9 h-9" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#333344]">
                1. Masuk Pakai Kode
              </h3>
              <p className="mt-1.5 text-sm text-[#777788] leading-relaxed">
                Siswa cukup masukkan 6 huruf kode kelas dari guru dan tulis nama
                panggilan.
              </p>
            </div>

            {/* Step 2 */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-[#438FE8] flex items-center justify-center mb-3.5">
                <StarSticker className="w-9 h-9" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#333344]">
                2. Susun Kartu Cerita
              </h3>
              <p className="mt-1.5 text-sm text-[#777788] leading-relaxed">
                Seret atau ketuk kartu kalimat ke kotak jawaban agar cocok dengan
                rumus matematika.
              </p>
            </div>

            {/* Step 3 */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-[#19B98C] flex items-center justify-center mb-3.5">
                <BalloonSticker className="w-9 h-9" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#333344]">
                3. Buka Level &amp; Poin
              </h3>
              <p className="mt-1.5 text-sm text-[#777788] leading-relaxed">
                Kumpulkan poin, buka level berikutnya secara berurutan, dan cek
                papan skor kelasmu!
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
