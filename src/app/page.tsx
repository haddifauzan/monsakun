import { SoundLink } from "@/components/common/sound-link";
import { Play } from "lucide-react";
import {
  PencilSticker,
  StarSticker,
  TrophySticker,
} from "@/components/common/kawaii-stickers";
import { HeroFloatingStickers } from "@/components/common/hero-floating-stickers";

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
      className="min-h-screen flex flex-col justify-between overflow-x-clip text-white selection:bg-[#FFC928] selection:text-[#333344]"
      style={{
        backgroundImage: `url("data:image/svg+xml,${PATTERN_SVG}"), linear-gradient(180deg, #9B17AC 0%, #6827C7 55%, #438FE8 100%)`,
      }}
    >
      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 h-16 sm:h-20 flex items-center justify-between gap-2 shrink-0">
        <SoundLink
          href="/"
          sound="select"
          className="inline-flex items-center gap-2 sm:gap-2.5 group focus:outline-none shrink-0"
        >
          <StarSticker className="w-7 h-7 sm:w-9 sm:h-9 transition-transform duration-200 group-hover:scale-110" />
          <span className="font-bold text-xl sm:text-[26px] tracking-wide text-white">
            MONSAKUN
          </span>
        </SoundLink>

        <nav className="flex items-center gap-2 sm:gap-3 shrink-0">
          <SoundLink
            href="/login"
            sound="select"
            className="inline-flex items-center justify-center rounded-full bg-[#9000FF]/90 hover:bg-[#591EB0] px-3.5 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-base font-semibold text-white whitespace-nowrap transition-colors"
          >
            Masuk Guru
          </SoundLink>
          <SoundLink
            href="/join"
            className="inline-flex items-center justify-center rounded-full bg-[#FFC928] hover:bg-[#FFD34E] px-3.5 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-base font-bold text-[#333344] whitespace-nowrap shadow-[0_3px_0_#D9A400] active:translate-y-0.5 active:shadow-none transition-all"
          >
            Gabung Kelas
          </SoundLink>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-8 lg:px-10 pb-8 pt-2">
        {/* Hero Section */}
        <section className="relative w-full max-w-7xl mx-auto text-center py-3 sm:py-7 lg:px-24">
          <HeroFloatingStickers />

          {/* Headline */}
          <h1 className="relative z-10 text-3xl sm:text-5xl lg:text-[62px] font-bold leading-[1.1] tracking-tight text-white max-w-4xl mx-auto">
            Susun Kartu, Buat Soal Cerita Matematika!
          </h1>

          {/* Kid-friendly Subtitle */}
          <p className="relative z-10 mt-3.5 sm:mt-4 text-base sm:text-lg lg:text-xl text-white/95 max-w-2xl mx-auto leading-relaxed font-normal">
            Yuk, berpetualang menyusun kartu cerita matematika yang seru! Pilih
            kartunya, pecahkan tantangannya, dan kumpulkan poin sebanyak-banyaknya
            bersama teman sekelasmu!
          </p>

          {/* Primary CTA */}
          <div className="relative z-10 mt-6 sm:mt-7 flex justify-center">
            <SoundLink
              href="/join"
              className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#FFC928] hover:bg-[#FFD34E] px-8 py-3.5 sm:px-10 sm:py-4 text-lg sm:text-xl font-bold text-[#333344] shadow-[0_4px_0_#D9A400] active:translate-y-0.5 active:shadow-none transition-all"
            >
              <Play className="w-5 h-5 fill-[#333344]" />
              <span>Mulai</span>
            </SoundLink>
          </div>
        </section>

        {/* How It Works White Card Panel */}
        <section className="w-full max-w-7xl mx-auto mt-5 bg-white text-[#333344] rounded-[32px] p-7 sm:p-10 shadow-xl">
          <h2 className="text-center text-2xl sm:text-3xl font-bold text-[#333344] mb-7">
            Cara Bermain MONSAKUN
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1: Contrasting sky-blue disc for yellow/pink PencilSticker */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 text-center flex flex-col items-center">
              <div className="w-20 h-20 rounded-full bg-[#DCEBFC] flex items-center justify-center mb-4">
                <PencilSticker className="w-13 h-13" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#333344]">
                1. Masuk Pakai Kode
              </h3>
              <p className="mt-2 text-sm sm:text-base text-[#777788] leading-relaxed">
                Masukkan 6 huruf kode kelas dari gurumu, tulis namamu, dan
                langsung siap bermain!
              </p>
            </div>

            {/* Step 2: Contrasting soft-lavender disc for bright yellow StarSticker */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 text-center flex flex-col items-center">
              <div className="w-20 h-20 rounded-full bg-[#E9DEFA] flex items-center justify-center mb-4">
                <StarSticker className="w-13 h-13" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#333344]">
                2. Susun Kartu Cerita
              </h3>
              <p className="mt-2 text-sm sm:text-base text-[#777788] leading-relaxed">
                Geser atau ketuk kartu kalimat ke dalam kotak jawaban agar cocok
                dengan rumus matematikanya.
              </p>
            </div>

            {/* Step 3: Contrasting soft-mint disc for gold TrophySticker */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 text-center flex flex-col items-center">
              <div className="w-20 h-20 rounded-full bg-[#D5F4EA] flex items-center justify-center mb-4">
                <TrophySticker className="w-13 h-13" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#333344]">
                3. Buka Level &amp; Poin
              </h3>
              <p className="mt-2 text-sm sm:text-base text-[#777788] leading-relaxed">
                Raih poin tertinggi, buka level baru secara berurutan, dan jadilah
                juara di papan skor kelasmu!
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
