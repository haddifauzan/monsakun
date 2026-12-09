"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Check, GripVertical, Lightbulb, Play, X } from "lucide-react";
import { playSound } from "@/lib/student-sound";
import {
  LightbulbSticker,
  MinusSticker,
  PlusSticker,
  StarSticker,
  TrophySticker,
} from "@/components/common/kawaii-stickers";

interface LevelGuideConfig {
  subtitle: string;
  formulaExample: string;
  instructionExample: string;
  answerSlots: [string, string, string];
  distractorCards: string[];
  explanation: string;
  badgeClass: string;
  sticker: "star" | "plus" | "minus" | "lightbulb" | "trophy";
}

const LEVEL_GUIDES: Record<number, LevelGuideConfig> = {
  1: {
    subtitle: "Soal Cerita Searah Rumus",
    formulaExample: "4 + 3 = ?",
    instructionExample:
      "Susun 3 kartu menjadi soal cerita penjumlahan tentang bebek di kolam sesuai rumus di bawah.",
    answerSlots: [
      "Di kolam ada 4 bebek.",
      "Lalu datang 3 bebek lagi.",
      "Berapa jumlah semua bebek di kolam sekarang?",
    ],
    distractorCards: [
      "Lalu 3 bebek pergi meninggalkan kolam.",
      "Berapa sisa bebek di kolam sekarang?",
    ],
    explanation:
      "Rumus 4 + 3 = ? bertanda tambah (+), jadi alur ceritanya langsung bertambah: mulai dari 4 bebek, datang 3 bebek lagi, lalu diakhiri pertanyaan jumlah semua bebek sekarang. Kartu yang bercerita tentang pergi atau sisa adalah pengecoh.",
    badgeClass: "bg-brand-yellow text-brand-text",
    sticker: "star",
  },
  2: {
    subtitle: "Soal Cerita Bagian yang Bertambah",
    formulaExample: "5 + ? = 8",
    instructionExample:
      "Susun 3 kartu menjadi soal cerita tentang balon Lani yang bertambah sesuai rumus di bawah.",
    answerSlots: [
      "Lani punya 5 balon.",
      "Ayah membelikan beberapa balon lagi sehingga menjadi 8 balon.",
      "Berapa balon yang dibelikan ayah?",
    ],
    distractorCards: [
      "Lani memberikan 5 balon kepada adiknya.",
      "Berapa jumlah balon Lani sekarang?",
    ],
    explanation:
      "Tanda ? berada di tengah penjumlahan (5 + ? = 8). Jumlah awal (5 balon) dan jumlah akhirnya (8 balon) sudah diketahui, jadi kalimat tanyanya harus menanyakan berapa balon yang bertambah.",
    badgeClass: "bg-brand-blue text-white",
    sticker: "plus",
  },
  3: {
    subtitle: "Soal Cerita Bagian yang Berkurang",
    formulaExample: "9 − ? = 4",
    instructionExample:
      "Susun 3 kartu menjadi soal cerita tentang donat ibu yang berkurang sesuai rumus di bawah.",
    answerSlots: [
      "Ibu menggoreng 9 donat.",
      "Setelah dimakan beberapa buah, donat tinggal 4.",
      "Berapa donat yang sudah dimakan?",
    ],
    distractorCards: [
      "Ibu menggoreng 4 donat lagi.",
      "Berapa sisa donat ibu sekarang?",
      "Di piring sekarang ada 9 donat baru.",
    ],
    explanation:
      "Tanda ? berada di tengah pengurangan (9 − ? = 4). Jumlah awal (9 donat) dan sisanya (4 donat) sudah diketahui, jadi kalimat tanyanya harus menanyakan berapa donat yang berkurang atau dimakan.",
    badgeClass: "bg-brand-blue text-white",
    sticker: "minus",
  },
  4: {
    subtitle: "Rumus Pengurangan, Cerita Bertambah",
    formulaExample: "9 − 5 = ?",
    instructionExample:
      "Walaupun rumus di bawah adalah pengurangan, susun 3 kartu menjadi soal cerita tentang piring di rak yang bertambah.",
    answerSlots: [
      "Di rak ada 5 piring.",
      "Ibu menaruh beberapa piring lagi sehingga jadi 9 piring.",
      "Berapa piring yang baru ditaruh ibu?",
    ],
    distractorCards: [
      "Di rak ada 9 piring, lalu 5 piring diambil.",
      "Berapa sisa piring di rak?",
      "Kakak memecahkan 5 piring di rak.",
    ],
    explanation:
      "Walaupun rumusnya pengurangan (9 − 5 = ?), itu adalah cara menghitung dari 5 + ? = 9. Jadi ceritanya tetap tentang piring yang bertambah dari 5 menjadi 9, lalu menanyakan berapa piring tambahannya.",
    badgeClass: "bg-brand-coral text-white",
    sticker: "lightbulb",
  },
  5: {
    subtitle: "Rumus Penjumlahan, Cerita Berkurang",
    formulaExample: "5 + 3 = ?",
    instructionExample:
      "Walaupun rumus di bawah adalah penjumlahan, susun 3 kartu menjadi soal cerita tentang stiker Dina yang berkurang.",
    answerSlots: [
      "Dina memberikan 3 stiker kepada adiknya.",
      "Sisa stiker Dina sekarang tinggal 5 lembar.",
      "Berapa banyak stiker Dina awalnya?",
    ],
    distractorCards: [
      "Dina membeli 3 stiker baru.",
      "Berapa sisa stiker Dina sekarang?",
      "Adik punya 5 stiker.",
      "Ibu memberi Dina 3 stiker lagi.",
    ],
    explanation:
      "Walaupun rumusnya penjumlahan (5 + 3 = ?), itu adalah cara menghitung dari ? − 3 = 5. Jadi ceritanya tetap tentang stiker yang berkurang 3 hingga tersisa 5, lalu menanyakan jumlah stiker Dina awalnya.",
    badgeClass: "bg-brand-primary text-white",
    sticker: "trophy",
  },
};

function GuideSticker({ name }: { name: LevelGuideConfig["sticker"] }) {
  switch (name) {
    case "plus":
      return <PlusSticker className="w-10 h-10" />;
    case "minus":
      return <MinusSticker className="w-10 h-10" />;
    case "lightbulb":
      return <LightbulbSticker className="w-10 h-10" />;
    case "trophy":
      return <TrophySticker className="w-10 h-10" />;
    default:
      return <StarSticker className="w-10 h-10" />;
  }
}

interface LevelGuideModalProps {
  open: boolean;
  levelNumber: number;
  totalInLevel: number;
  onClose: () => void;
}

export function LevelGuideModal({
  open,
  levelNumber,
  totalInLevel,
  onClose,
}: LevelGuideModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  const guide = LEVEL_GUIDES[levelNumber] || LEVEL_GUIDES[1];

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[rgba(51,51,68,0.60)] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-guide-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          playSound("back");
          onClose();
        }
      }}
    >
      <div className="w-full max-w-3xl bg-white rounded-[28px] overflow-hidden shadow-[0_8px_0_rgba(51,51,68,0.18)] border-2 border-brand-border animate-pop-in my-auto max-h-[92vh] flex flex-col font-sans text-brand-text">
        {/* Top Flat Purple Banner */}
        <div className="relative bg-[#A51BB4] px-5 sm:px-6 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-[0_3px_0_rgba(51,51,68,0.12)] shrink-0">
              <GuideSticker name={guide.sticker} />
            </div>
            <div className="min-w-0">
              <span
                id="level-guide-title"
                className="inline-block px-3 py-0.5 rounded-full bg-[#6827C7] text-[#FFC928] text-xs font-bold uppercase tracking-wide"
              >
                Panduan Level {levelNumber}
              </span>
              <p className="text-lg sm:text-xl font-bold text-white leading-tight truncate mt-0.5">
                {guide.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playSound("back");
              onClose();
            }}
            aria-label="Tutup panduan level"
            className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
          {/* Example PlayBoard Container (mirrors actual GameplayBoard) */}
          <div className="rounded-[24px] border-2 border-brand-border bg-brand-bg/50 p-4 sm:p-5 space-y-4">
            {/* Instruction & Formula Pill */}
            <div className="text-center space-y-2.5">
              <span className="inline-block px-3 py-0.5 rounded-full bg-tint-violet text-brand-primary-ink text-xs font-bold uppercase tracking-wider">
                Contoh Soal &amp; Jawaban Benar
              </span>
              <p className="text-sm sm:text-base font-medium text-brand-text leading-snug">
                {guide.instructionExample}
              </p>
              <div className="inline-flex items-center justify-center px-6 py-2 rounded-[16px] bg-[#6827C7] text-white shadow-[0_3px_0_#4E1A99]">
                <span className="text-2xl sm:text-3xl font-bold tabular-nums tracking-wide leading-none">
                  {guide.formulaExample}
                </span>
              </div>
            </div>

            {/* 2-Column Preview: Filled Answer Slots (Left) + Card Tray (Right) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-1">
              {/* Left: Filled Correct Answer Slots */}
              <div className="md:col-span-7 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wide text-[#0B7D5D]">
                    JAWABANMU (CONTOH BENAR)
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tint-green text-brand-green-ink text-[11px] font-bold">
                    <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                    Terisi Tepat
                  </span>
                </div>

                <div className="space-y-2">
                  {guide.answerSlots.map((sentence, idx) => (
                    <div
                      key={idx}
                      className="rounded-[16px] px-3 py-2.5 bg-[#D5F4EA] border-2 border-[#19B98C] flex items-center gap-2.5 shadow-xs"
                    >
                      <span className="w-7 h-7 rounded-full bg-[#19B98C] text-[#333344] font-bold text-sm flex items-center justify-center shrink-0 tabular-nums">
                        {idx + 1}
                      </span>
                      <span className="text-sm sm:text-[15px] font-medium text-[#333344] leading-snug">
                        {sentence}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Card Tray showing remaining distractors */}
              <div className="md:col-span-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wide text-[#666677]">
                    KARTU CERITA
                  </span>
                  <span className="text-[11px] font-medium text-[#666677]">
                    Sisa pengecoh
                  </span>
                </div>

                <div className="space-y-2">
                  {guide.distractorCards.map((card, idx) => (
                    <div
                      key={idx}
                      className="rounded-[16px] px-3 py-2.5 bg-white border-2 border-[#E6E1F2] flex items-center gap-2 opacity-85"
                    >
                      <GripVertical
                        className="w-4 h-4 text-[#666677] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-medium text-[#666677] leading-snug">
                        {card}
                      </span>
                    </div>
                  ))}
                  <div className="rounded-[16px] px-3 py-2 border-2 border-dashed border-[#E6E1F2] bg-[#E9DEFA]/40 text-center text-xs font-medium text-[#666677]">
                    3 kartu benar sudah dipasang di kotak 1, 2, 3
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Explanation Box: Why this is the correct answer */}
          <div className="rounded-2xl bg-tint-yellow border-2 border-brand-yellow p-4 flex items-start gap-3">
            <span className="w-9 h-9 rounded-full bg-brand-yellow text-brand-text flex items-center justify-center shrink-0 mt-0.5">
              <Lightbulb className="w-5 h-5" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-bold text-brand-text">
                Mengapa jawabannya seperti ini?
              </p>
              <p className="text-sm sm:text-base text-brand-text/90 leading-relaxed">
                {guide.explanation}
              </p>
            </div>
          </div>

          {/* Footer: Quick Rules + CTA */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <p className="text-xs sm:text-sm text-brand-muted-strong font-medium">
              Level ini memiliki{" "}
              <strong className="text-brand-text">{totalInLevel} soal</strong> •
              Skor 100/80/60/40 • Petunjuk jika salah.
            </p>
            <button
              type="button"
              onClick={() => {
                playSound("click");
                onClose();
              }}
              className="h-12 sm:h-13 px-7 rounded-full bg-brand-yellow text-brand-text font-bold text-lg inline-flex items-center justify-center gap-2 shadow-[0_4px_0_rgba(51,51,68,0.20)] student-btn cursor-pointer shrink-0"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Siap, Mulai Main!</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
