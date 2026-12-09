"use client";

import Link from "next/link";
import { Check, CircleDot, Lock } from "lucide-react";
import type { StudentLevelQuestionItem } from "@/lib/student-progress";
import { playSound } from "@/lib/student-sound";

interface QuestionNumberGridProps {
  levelNumber: number;
  questions: StudentLevelQuestionItem[];
  shakingQuestionId: string | null;
  onLockedQuestionClick: (question: StudentLevelQuestionItem) => void;
}

export function QuestionNumberGrid({
  levelNumber,
  questions,
  shakingQuestionId,
  onLockedQuestionClick,
}: QuestionNumberGridProps) {
  if (questions.length === 0) {
    return (
      <div className="px-5 sm:px-6 pb-6 pt-3 border-t-2 border-brand-border bg-brand-bg/40 rounded-b-[22px]">
        <p className="text-base font-medium text-brand-muted-strong">
          Soal belum tersedia. Tunggu gurumu menyiapkannya, ya!
        </p>
      </div>
    );
  }

  return (
    <div className="px-5 sm:px-6 pb-6 pt-3 border-t-2 border-brand-border bg-brand-bg/40 rounded-b-[22px]">
      <p className="text-sm font-bold uppercase tracking-wider text-brand-muted-strong mb-3">
        Daftar Soal di Level {levelNumber} (Kerjakan berurutan dari Soal 1)
      </p>

      <div className="flex flex-wrap gap-3">
        {questions.map((question) => {
          const isShaking = shakingQuestionId === question.levelQuestionId;

          if (!question.isUnlocked) {
            return (
              <button
                key={question.levelQuestionId}
                type="button"
                aria-disabled="true"
                onClick={() => onLockedQuestionClick(question)}
                className={`h-14 min-w-[168px] px-4 rounded-2xl border-2 font-bold text-lg flex items-center gap-3 transition-all shadow-sm bg-brand-disabled/70 border-brand-border text-brand-muted-strong cursor-not-allowed opacity-70 ${
                  isShaking ? "animate-wiggle" : ""
                }`}
              >
                <span className="w-9 h-9 rounded-full flex items-center justify-center text-base font-bold tabular-nums shrink-0 bg-white text-brand-muted-strong border border-brand-border">
                  <Lock className="w-4 h-4 text-brand-muted-strong" />
                </span>
                <div className="text-left leading-tight">
                  <span className="text-sm font-bold flex items-center gap-1.5">
                    <span>Soal {question.position}</span>
                    <span className="text-[10px] uppercase font-semibold text-brand-muted-strong px-1.5 py-0.5 bg-brand-disabled rounded">
                      Terkunci
                    </span>
                  </span>
                  <span className="block text-xs font-medium text-brand-muted-strong">
                    Terkunci
                  </span>
                </div>
              </button>
            );
          }

          const cardTone = question.isCompleted
            ? "bg-tint-green border-brand-green text-brand-text hover:-translate-y-0.5"
            : question.isAttempted
              ? "bg-tint-yellow border-brand-yellow text-brand-text hover:-translate-y-0.5"
              : "bg-white border-brand-border text-brand-text hover:border-brand-primary hover:-translate-y-0.5";

          const circleTone = question.isCompleted
            ? "bg-brand-green text-brand-text"
            : question.isAttempted
              ? "bg-brand-yellow text-brand-text"
              : "bg-tint-violet text-brand-primary-ink";

          return (
            <Link
              key={question.levelQuestionId}
              href={`/student/play/${question.levelQuestionId}`}
              onClick={() => playSound("select")}
              className={`h-14 min-w-[168px] px-4 rounded-2xl border-2 font-bold text-lg flex items-center gap-3 transition-all shadow-sm ${cardTone}`}
            >
              <span
                className={`w-9 h-9 rounded-full flex items-center justify-center text-base font-bold tabular-nums shrink-0 ${circleTone}`}
              >
                {question.isCompleted ? (
                  <Check className="w-5 h-5" />
                ) : question.isAttempted ? (
                  <CircleDot className="w-5 h-5" />
                ) : (
                  question.position
                )}
              </span>
              <div className="text-left leading-tight">
                <span className="text-sm font-bold flex items-center gap-1.5">
                  <span>Soal {question.position}</span>
                  {question.isCompleted && (
                    <span className="text-[10px] uppercase font-bold text-brand-green-ink px-1.5 py-0.5 bg-white/80 rounded">
                      Selesai
                    </span>
                  )}
                </span>
                <span className="block text-xs font-medium text-brand-muted-strong tabular-nums">
                  {question.operationExpression || "Siap dikerjakan"}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
