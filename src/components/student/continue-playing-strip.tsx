"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import type { ContinuePlayingTarget } from "@/lib/student-progress";
import { playSound } from "@/lib/student-sound";

interface ContinuePlayingStripProps {
  publishedLevelsCount: number;
  allCompleted: boolean;
  activeLevelNumber: number;
  completedQuestions: number;
  continueTarget: ContinuePlayingTarget | null;
}

export function ContinuePlayingStrip({
  publishedLevelsCount,
  allCompleted,
  activeLevelNumber,
  completedQuestions,
  continueTarget,
}: ContinuePlayingStripProps) {
  if (publishedLevelsCount === 0) {
    return null;
  }

  const ctaHref = allCompleted
    ? "/student/progress"
    : continueTarget
      ? `/student/play/${continueTarget.levelQuestionId}`
      : "/student/levels";

  const ctaLabel = allCompleted
    ? "Lihat Progres"
    : completedQuestions === 0
      ? "Mulai Main!"
      : "Lanjut";

  const progressPercent = continueTarget
    ? (continueTarget.levelDoneCount /
        Math.max(1, continueTarget.levelTotalCount)) *
      100
    : 100;

  return (
    <section
      aria-label="Lanjut Main"
      className="bg-white rounded-[24px] overflow-hidden shadow-[0_6px_0_rgba(51,51,68,0.12)] border-2 border-brand-border flex flex-col sm:flex-row items-stretch"
    >
      {/* Yellow Label Block */}
      <div className="bg-brand-yellow px-6 py-4 sm:py-5 sm:w-44 flex sm:flex-col items-center justify-between sm:justify-center text-center shrink-0">
        <span className="text-xl font-bold text-brand-text leading-tight uppercase tracking-wide">
          Lanjut Main
        </span>
        <span className="text-xs font-bold uppercase px-2.5 py-0.5 rounded-full bg-white text-brand-text mt-0 sm:mt-1.5">
          {allCompleted ? "Selesai" : `Level ${activeLevelNumber}`}
        </span>
      </div>

      {/* White Strip Content */}
      <div className="flex-1 px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {allCompleted || !continueTarget ? (
          <div>
            <p className="text-xl font-bold text-brand-text">
              Hebat! Semua level sudah selesai!
            </p>
            <p className="text-base text-brand-muted-strong">
              Kamu bisa mengulang soal untuk latihan atau melihat progresmu.
            </p>
          </div>
        ) : (
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-brand-primary-ink uppercase tracking-wide">
              Level {continueTarget.levelNumber} • Soal{" "}
              {continueTarget.questionPosition} dari{" "}
              {continueTarget.levelTotalCount}
            </p>
            <p className="text-base sm:text-xl font-bold text-brand-text leading-snug break-words">
              {continueTarget.levelTitle}
            </p>
            <div className="mt-2 flex items-center gap-3 max-w-sm">
              <div
                role="progressbar"
                aria-valuenow={continueTarget.levelDoneCount}
                aria-valuemin={0}
                aria-valuemax={continueTarget.levelTotalCount}
                className="flex-1 h-3 rounded-full bg-brand-disabled overflow-hidden"
              >
                <div
                  className="h-full bg-brand-green rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span className="text-sm font-bold text-brand-text tabular-nums">
                {continueTarget.levelDoneCount}/{continueTarget.levelTotalCount}
              </span>
            </div>
          </div>
        )}

        <Link
          href={ctaHref}
          onClick={() => playSound("click")}
          className="h-14 px-7 rounded-full bg-brand-yellow text-brand-text font-bold text-xl inline-flex items-center justify-center gap-2 shadow-[0_4px_0_rgba(51,51,68,0.20)] student-btn shrink-0"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>{ctaLabel}</span>
        </Link>
      </div>
    </section>
  );
}
