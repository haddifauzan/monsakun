"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import { ArrowRight, Check, FileText, Layers, Lightbulb } from "lucide-react";
import { playSound } from "@/lib/student-sound";
import {
  ClipboardSticker,
  FlagSticker,
  StarSticker,
  TrophySticker,
} from "@/components/common/kawaii-stickers";

interface IncorrectFeedbackBannerProps {
  hintAvailable: boolean;
  onOpenHint: () => void;
  onDismiss: () => void;
}

export function IncorrectFeedbackBanner({
  hintAvailable,
  onOpenHint,
  onDismiss,
}: IncorrectFeedbackBannerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mt-6 p-4 sm:p-5 rounded-[22px] bg-[#FDE0E0] border-2 border-[#F45B5B] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-pop-in"
    >
      <div className="flex items-center gap-3.5">
        <div className="shrink-0 p-1 bg-white rounded-2xl shadow-sm border border-[#F45B5B]/30 flex items-center justify-center">
          <ClipboardSticker className="w-12 h-12" />
        </div>
        <div>
          <div className="text-lg sm:text-xl font-bold text-[#C62F2F] flex items-center gap-2">
            <span>Belum tepat. Coba susun lagi, ya!</span>
          </div>
          <div className="text-sm sm:text-base text-[#333344] mt-0.5">
            Kartu tetap ada di kotaknya. Kamu bisa menukar atau mengganti kartu
            kapan saja.
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
        {hintAvailable && (
          <button
            type="button"
            onClick={onOpenHint}
            className="h-11 px-5 rounded-full bg-[#438FE8] text-white font-semibold text-base inline-flex items-center gap-2 shadow-[0_3px_0_#2C6FC2] hover:brightness-[1.04] active:translate-y-[2px] cursor-pointer"
          >
            <Lightbulb className="w-4 h-4" />
            <span>Petunjuk</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            playSound("select");
            onDismiss();
          }}
          className="h-11 px-5 rounded-full bg-[#FFC928] text-[#333344] font-semibold text-base inline-flex items-center gap-2 shadow-[0_3px_0_#D9A400] hover:brightness-[1.03] active:translate-y-[2px] cursor-pointer"
        >
          <span>Coba Lagi</span>
        </button>
      </div>
    </div>
  );
}

interface FeedbackOverlayProps {
  open: boolean;
  attemptId: string;
  scoreAwarded: number;
  isReplay: boolean;
  levelCompleted: boolean;
  nextLevelUnlocked: boolean;
  nextLevelQuestionId: string | null;
}

export function FeedbackOverlay({
  open,
  attemptId,
  scoreAwarded,
  isReplay,
  levelCompleted,
  nextLevelUnlocked,
  nextLevelQuestionId,
}: FeedbackOverlayProps) {
  if (!open || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(51,51,68,0.55)]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="correct-modal-title"
    >
      <div className="w-full max-w-[500px] bg-white rounded-[28px] p-6 sm:p-8 text-center shadow-[0_6px_0_rgba(51,51,68,0.12)] border-2 border-brand-green animate-pop-in">
        <div className="w-24 h-24 rounded-full bg-tint-green mx-auto mb-4 flex items-center justify-center animate-bounce-once">
          {nextLevelUnlocked || levelCompleted ? (
            <TrophySticker className="w-[68px] h-[68px]" />
          ) : (
            <StarSticker className="w-[68px] h-[68px]" />
          )}
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-green text-brand-text font-bold text-lg mb-3">
          <Check className="w-5 h-5" />
          <span>Benar! Hebat!</span>
        </div>

        <h3
          id="correct-modal-title"
          className="text-2xl sm:text-3xl font-bold text-brand-text mb-2"
        >
          Soal ceritamu sudah tepat!
        </h3>

        {isReplay ? (
          <p className="text-base text-brand-muted-strong bg-brand-bg rounded-2xl py-2.5 px-4 mb-5">
            Kamu sudah menyelesaikan soal ini (poin tidak bertambah).
          </p>
        ) : (
          <div className="inline-block px-5 py-2 rounded-2xl bg-tint-yellow text-brand-text font-bold text-2xl tabular-nums mb-5 animate-float-up">
            +{scoreAwarded} poin
          </div>
        )}

        {nextLevelUnlocked ? (
          <div className="mb-5 p-4 rounded-2xl bg-tint-primary border-2 border-brand-primary flex items-center justify-center gap-3">
            <FlagSticker className="w-10 h-10 shrink-0" />
            <p className="text-lg font-bold text-brand-primary-ink">
              Level berikutnya sudah terbuka!
            </p>
          </div>
        ) : levelCompleted ? (
          <div className="mb-5 p-4 rounded-2xl bg-tint-green border-2 border-brand-green flex items-center justify-center gap-3">
            <StarSticker className="w-10 h-10 shrink-0" />
            <p className="text-lg font-bold text-brand-green-ink">
              Semua soal di level ini selesai!
            </p>
          </div>
        ) : null}

        <div className="flex flex-col sm:flex-row gap-3 mt-2">
          <Link
            href="/student/levels"
            onClick={() => playSound("back")}
            className="flex-1 h-14 rounded-full border-2 border-brand-border bg-white text-brand-text font-bold text-lg inline-flex items-center justify-center gap-2 hover:bg-brand-bg transition-colors"
          >
            <Layers className="w-5 h-5" />
            <span>Kembali ke Level</span>
          </Link>

          {nextLevelQuestionId && (
            <Link
              href={`/student/play/${nextLevelQuestionId}`}
              onClick={() => playSound("click")}
              className="flex-1 h-14 rounded-full bg-brand-yellow text-brand-text font-bold text-lg inline-flex items-center justify-center gap-2 shadow-[0_4px_0_rgba(51,51,68,0.20)] student-btn"
            >
              <span>Soal Berikutnya</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          )}
        </div>

        <div className="mt-4">
          <Link
            href={`/student/results/${attemptId}`}
            onClick={() => playSound("select")}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary-ink hover:underline"
          >
            <FileText className="w-4 h-4" />
            <span>Lihat Detail Hasil Pengerjaan</span>
          </Link>
        </div>
      </div>
    </div>,
    document.body
  );
}
