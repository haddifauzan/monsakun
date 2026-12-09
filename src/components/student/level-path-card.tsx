"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Lock, Play } from "lucide-react";
import type {
  StudentLevelPathItem,
  StudentLevelQuestionItem,
} from "@/lib/student-progress";
import { BookSticker, StarSticker } from "@/components/common/kawaii-stickers";
import { QuestionNumberGrid } from "@/components/student/question-number-grid";
import { playSound } from "@/lib/student-sound";

interface LevelPathCardProps {
  level: StudentLevelPathItem;
  isExpanded: boolean;
  isShaking: boolean;
  shakingQuestionId: string | null;
  onToggle: () => void;
  onLockedClick: () => void;
  onLockedQuestionClick: (question: StudentLevelQuestionItem) => void;
}

export function LevelPathCard({
  level,
  isExpanded,
  isShaking,
  shakingQuestionId,
  onToggle,
  onLockedClick,
  onLockedQuestionClick,
}: LevelPathCardProps) {
  const isLocked = level.state === "locked";
  const isCompleted = level.state === "completed";
  const progressPercent =
    (level.doneCount / Math.max(1, level.totalCount)) * 100;

  const handleActivate = () => {
    if (isLocked) {
      onLockedClick();
    } else {
      onToggle();
    }
  };

  return (
    <div
      className={`rounded-[24px] border-2 transition-all ${
        isShaking ? "animate-wiggle" : ""
      } ${
        isLocked
          ? "bg-brand-disabled border-brand-border"
          : "bg-white border-brand-border shadow-[0_6px_0_rgba(51,51,68,0.12)]"
      }`}
    >
      {/* Level Card Header */}
      <div
        role="button"
        tabIndex={0}
        aria-disabled={isLocked}
        aria-expanded={!isLocked ? isExpanded : undefined}
        onClick={handleActivate}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleActivate();
          }
        }}
        className={`p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer rounded-[24px] ${
          isLocked ? "opacity-90" : "hover:bg-brand-bg/40"
        }`}
      >
        <div className="flex items-start sm:items-center gap-4">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-2xl shrink-0 tabular-nums ${
              isCompleted
                ? "bg-brand-green text-brand-text"
                : isLocked
                  ? "bg-white text-brand-muted-strong border border-brand-border"
                  : "bg-brand-yellow text-brand-text"
            }`}
          >
            {isLocked ? <Lock className="w-6 h-6" /> : level.levelNumber}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h2 className="text-xl sm:text-2xl font-bold text-brand-text">
                {level.title}
              </h2>

              {isCompleted && (
                <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-tint-green text-brand-green-ink text-sm font-bold">
                  <Check className="w-4 h-4" />
                  Selesai
                </span>
              )}

              {level.state === "unlocked" && (
                <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-tint-yellow text-brand-yellow-ink text-sm font-bold">
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Terbuka
                </span>
              )}

              {isLocked && (
                <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-white text-brand-muted-strong text-sm font-bold border border-brand-border">
                  <Lock className="w-3.5 h-3.5" />
                  Terkunci
                </span>
              )}
            </div>

            <p className="text-base text-brand-muted-strong">
              {isLocked
                ? `Selesaikan Level ${Math.max(1, level.levelNumber - 1)} dulu untuk membuka level ini.`
                : level.description}
            </p>

            {!isLocked && (
              <div className="mt-2.5 flex items-center gap-3 max-w-xs">
                <div
                  role="progressbar"
                  aria-valuenow={level.doneCount}
                  aria-valuemin={0}
                  aria-valuemax={level.totalCount}
                  className="flex-1 h-3 rounded-full bg-brand-disabled overflow-hidden"
                >
                  <div
                    className="h-full bg-brand-green rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <span className="text-sm font-bold text-brand-text tabular-nums">
                  {level.doneCount}/{level.totalCount} soal
                </span>
              </div>
            )}
          </div>
        </div>

        {!isLocked && (
          <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
            {isCompleted && <StarSticker className="w-11 h-11" />}
            <span className="h-12 px-6 rounded-full bg-brand-yellow text-brand-text font-bold text-lg inline-flex items-center gap-2 shadow-[0_4px_0_rgba(51,51,68,0.20)]">
              <Play className="w-4 h-4 fill-current" />
              <span>{isExpanded ? "Tutup Soal" : "Pilih Soal"}</span>
            </span>
          </div>
        )}
      </div>

      {/* Expanded Question Grid */}
      {!isLocked && isExpanded && (
        <QuestionNumberGrid
          levelNumber={level.levelNumber}
          questions={level.questions}
          shakingQuestionId={shakingQuestionId}
          onLockedQuestionClick={onLockedQuestionClick}
        />
      )}
    </div>
  );
}

interface StudentLevelPathListProps {
  levels: StudentLevelPathItem[];
}

export function StudentLevelPathList({ levels }: StudentLevelPathListProps) {
  const defaultExpandedId =
    levels.find((lvl) => lvl.state === "unlocked")?.id ?? null;

  const [expandedLevelId, setExpandedLevelId] = useState<string | null>(
    defaultExpandedId
  );
  const [shakingLevelId, setShakingLevelId] = useState<string | null>(null);
  const [shakingQuestionId, setShakingQuestionId] = useState<string | null>(
    null
  );
  const [toastMsg, setToastMsg] = useState("");

  const shakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (message: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMsg(message);
    toastTimerRef.current = setTimeout(() => setToastMsg(""), 2600);
  };

  const handleLockedLevelClick = (level: StudentLevelPathItem) => {
    playSound("locked");
    if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    setShakingLevelId(level.id);
    setShakingQuestionId(null);
    showToast(
      `Selesaikan Level ${Math.max(1, level.levelNumber - 1)} dulu ya!`
    );
    shakeTimerRef.current = setTimeout(() => setShakingLevelId(null), 320);
  };

  const handleLockedQuestionClick = (question: StudentLevelQuestionItem) => {
    playSound("locked");
    if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    setShakingQuestionId(question.levelQuestionId);
    setShakingLevelId(null);
    showToast(
      `Selesaikan Soal ${Math.max(1, question.position - 1)} terlebih dahulu ya!`
    );
    shakeTimerRef.current = setTimeout(() => setShakingQuestionId(null), 320);
  };

  if (levels.length === 0) {
    return (
      <div className="bg-white rounded-[28px] p-10 text-center border-2 border-brand-border shadow-[0_6px_0_rgba(51,51,68,0.12)] flex flex-col items-center">
        <BookSticker className="w-[76px] h-[76px] mb-3" />
        <h2 className="text-2xl font-bold text-brand-text">
          Guru belum membuka level
        </h2>
        <p className="text-base text-brand-muted-strong mt-1">
          Tunggu gurumu menyiapkan level pertama ya!
        </p>
      </div>
    );
  }

  return (
    <>
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 px-6 py-3.5 rounded-full bg-brand-text text-white font-bold text-lg shadow-[0_6px_0_rgba(51,51,68,0.22)] flex items-center gap-2.5 animate-pop-in"
        >
          <Lock className="w-5 h-5 text-brand-yellow shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="space-y-4">
        {levels.map((level) => {
          const isExpanded = expandedLevelId === level.id;
          return (
            <LevelPathCard
              key={level.id}
              level={level}
              isExpanded={isExpanded}
              isShaking={shakingLevelId === level.id}
              shakingQuestionId={shakingQuestionId}
              onToggle={() => {
                playSound(isExpanded ? "back" : "select");
                setExpandedLevelId(isExpanded ? null : level.id);
              }}
              onLockedClick={() => handleLockedLevelClick(level)}
              onLockedQuestionClick={handleLockedQuestionClick}
            />
          );
        })}
      </div>
    </>
  );
}
