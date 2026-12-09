"use client";

import Link from "next/link";
import {
  BookSticker,
  CalculatorSticker,
  ChartSticker,
  FlagSticker,
  TrophySticker,
} from "@/components/common/kawaii-stickers";
import { playSound } from "@/lib/student-sound";

interface StudentMenuGridProps {
  hasPublishedLevels: boolean;
  nextLevelQuestionId: string | null;
}

export function StudentMenuGrid({
  hasPublishedLevels,
  nextLevelQuestionId,
}: StudentMenuGridProps) {
  const playHref = nextLevelQuestionId
    ? `/student/play/${nextLevelQuestionId}`
    : "/student/levels";

  const tiles = [
    {
      id: "play",
      title: "Main",
      subtitle: hasPublishedLevels
        ? "Susun soal cerita sekarang"
        : "Guru belum membuka level",
      cta: hasPublishedLevels ? "MAIN" : "BELUM DIBUKA",
      discBg: hasPublishedLevels ? "bg-[#FFF3CC]" : "bg-brand-disabled",
      btnClass: hasPublishedLevels
        ? "bg-brand-yellow text-brand-text shadow-[0_4px_0_rgba(51,51,68,0.20)]"
        : "bg-brand-disabled text-brand-muted-strong",
      href: playHref,
      disabled: !hasPublishedLevels,
      sticker: hasPublishedLevels ? (
        <CalculatorSticker className="w-14 h-14 sm:w-[74px] sm:h-[74px]" />
      ) : (
        <BookSticker className="w-14 h-14 sm:w-[74px] sm:h-[74px]" />
      ),
    },
    {
      id: "levels",
      title: "Level",
      subtitle: "Pilih tingkat belajarmu",
      cta: "LIHAT LEVEL",
      discBg: "bg-[#DCEBFC]",
      btnClass:
        "bg-brand-blue text-white shadow-[0_4px_0_rgba(51,51,68,0.20)]",
      href: "/student/levels",
      disabled: false,
      sticker: <FlagSticker className="w-14 h-14 sm:w-[74px] sm:h-[74px]" />,
    },
    {
      id: "progress",
      title: "Progresku",
      subtitle: "Lihat bintang & riwayatmu",
      cta: "LIHAT",
      discBg: "bg-[#D5F4EA]",
      btnClass:
        "bg-brand-green text-brand-text shadow-[0_4px_0_rgba(51,51,68,0.20)]",
      href: "/student/progress",
      disabled: false,
      sticker: <ChartSticker className="w-14 h-14 sm:w-[74px] sm:h-[74px]" />,
    },
    {
      id: "leaderboard",
      title: "Papan Skor",
      subtitle: "Lihat peringkat teman sekelas",
      cta: "LIHAT",
      discBg: "bg-[#FDE0E0]",
      btnClass:
        "bg-brand-coral text-white shadow-[0_4px_0_rgba(51,51,68,0.20)]",
      href: "/student/leaderboard",
      disabled: false,
      sticker: <TrophySticker className="w-14 h-14 sm:w-[74px] sm:h-[74px]" />,
    },
  ];

  return (
    <section
      aria-label="Menu Utama Siswa"
      className="bg-white rounded-[32px] p-4 sm:p-8 shadow-[0_6px_0_rgba(51,51,68,0.12)] border-2 border-brand-border"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {tiles.map((tile) => {
          const content = (
            <>
              <div
                className={`w-20 h-20 sm:w-28 sm:h-28 rounded-full ${tile.discBg} flex items-center justify-center shrink-0 transition-transform duration-150 ${
                  tile.disabled ? "" : "group-hover:scale-105"
                }`}
              >
                {tile.sticker}
              </div>

              <div className="flex-1 min-w-0">
                <h2 className="text-xl sm:text-[26px] font-bold text-brand-text leading-tight">
                  {tile.title}
                </h2>
                <p className="text-sm sm:text-base text-brand-muted-strong mt-1 mb-3 sm:mb-3.5 leading-snug">
                  {tile.subtitle}
                </p>
                <span
                  className={`inline-flex items-center justify-center min-h-11 py-1.5 px-4 sm:px-6 rounded-full font-bold text-base sm:text-[19px] leading-tight whitespace-nowrap ${tile.btnClass}`}
                >
                  {tile.cta}
                </span>
              </div>
            </>
          );

          if (tile.disabled) {
            return (
              <div
                key={tile.id}
                aria-disabled="true"
                className="text-left p-4 sm:p-6 rounded-[24px] bg-brand-disabled/40 border-2 border-brand-border flex items-center gap-4 sm:gap-5 min-h-[120px] sm:min-h-[132px] opacity-80 cursor-not-allowed"
              >
                {content}
              </div>
            );
          }

          return (
            <Link
              key={tile.id}
              href={tile.href}
              onClick={() => playSound("click")}
              className="group text-left p-4 sm:p-6 rounded-[24px] bg-white border-2 border-brand-border hover:border-brand-primary hover:-translate-y-1 transition-all flex items-center gap-4 sm:gap-5 min-h-[120px] sm:min-h-[132px] shadow-sm hover:shadow-[0_6px_0_rgba(51,51,68,0.12)]"
            >
              {content}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
