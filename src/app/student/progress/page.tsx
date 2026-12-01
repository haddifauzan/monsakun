import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Check, CheckCircle2, CircleDot, Layers, Lock, Star } from "lucide-react";
import { getStudentSession } from "@/lib/student-session";
import { getStudentProgressDetail } from "@/lib/progress-leaderboard";
import {
  ButterflySticker,
  MoonSticker,
} from "@/components/common/kawaii-stickers";
import { StudentBackButton } from "@/components/student/student-back-button";
import { AttemptHistoryList } from "@/components/student/attempt-history-list";

export const metadata: Metadata = {
  title: "Progresku — MONSAKUN",
  description:
    "Pantau total poin, kemajuan setiap level, dan riwayat pengerjaan soal MONSAKUN milikmu.",
};

async function StudentProgressContent() {
  const session = await getStudentSession();
  if (!session) {
    redirect("/join");
  }

  const progress = await getStudentProgressDetail(
    session.id,
    session.classroomId
  );

  return (
    <div className="space-y-6 pb-8">
      <StudentBackButton href="/student/dashboard" label="Kembali ke Beranda" />

      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white">
            Progresku
          </h1>
          <p className="text-lg text-white/90 mt-1">
            Catatan bintang dan soal yang sudah kamu selesaikan di{" "}
            {session.classroomName}
          </p>
        </div>
        <div className="hidden sm:block" aria-hidden="true">
          <ButterflySticker className="w-16 h-16" />
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-[24px] p-5 border-2 border-brand-border shadow-[0_6px_0_rgba(51,51,68,0.12)] flex items-center gap-4">
          <span className="w-14 h-14 rounded-full bg-tint-yellow text-brand-yellow-ink flex items-center justify-center shrink-0">
            <Star className="w-7 h-7 fill-current" />
          </span>
          <div>
            <p className="text-sm font-medium text-brand-muted-strong">
              Total Poin
            </p>
            <p className="text-3xl font-bold text-brand-text tabular-nums">
              {progress.summary.totalScore}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-[24px] p-5 border-2 border-brand-border shadow-[0_6px_0_rgba(51,51,68,0.12)] flex items-center gap-4">
          <span className="w-14 h-14 rounded-full bg-tint-green text-brand-green-ink flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-7 h-7" />
          </span>
          <div>
            <p className="text-sm font-medium text-brand-muted-strong">
              Soal Selesai
            </p>
            <p className="text-3xl font-bold text-brand-text tabular-nums">
              {progress.summary.completedQuestions}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-[24px] p-5 border-2 border-brand-border shadow-[0_6px_0_rgba(51,51,68,0.12)] flex items-center gap-4">
          <span className="w-14 h-14 rounded-full bg-tint-blue text-brand-blue-ink flex items-center justify-center shrink-0">
            <Layers className="w-7 h-7" />
          </span>
          <div>
            <p className="text-sm font-medium text-brand-muted-strong">
              Level Selesai
            </p>
            <p className="text-3xl font-bold text-brand-text tabular-nums">
              {progress.summary.completedLevels}/
              {progress.summary.publishedLevelsCount}
            </p>
          </div>
        </div>
      </div>

      {/* Level Progress Bars + Question Status Pills */}
      <section className="bg-white rounded-[28px] p-6 border-2 border-brand-border shadow-[0_6px_0_rgba(51,51,68,0.12)] space-y-4">
        <h2 className="text-2xl font-bold text-brand-text">
          Kemajuan Setiap Level
        </h2>

        {progress.levels.length === 0 ? (
          <div className="py-8 text-center flex flex-col items-center">
            <MoonSticker className="w-16 h-16 mb-2" />
            <p className="text-lg text-brand-muted-strong">
              Guru belum mempublikasikan level di kelas ini.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {progress.levels.map((lvl) => {
              const isComplete = lvl.state === "completed";
              const pct = (lvl.doneCount / Math.max(1, lvl.totalCount)) * 100;

              return (
                <div
                  key={lvl.id}
                  className="p-4 rounded-2xl bg-brand-bg border border-brand-border space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-lg font-bold text-brand-text">
                      {lvl.title}
                    </p>
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-sm font-bold ${
                        isComplete
                          ? "bg-tint-green text-brand-green-ink"
                          : lvl.state === "locked"
                            ? "bg-white text-brand-muted-strong border border-brand-border"
                            : "bg-tint-blue text-brand-blue-ink"
                      }`}
                    >
                      {isComplete ? (
                        <Check className="w-4 h-4" />
                      ) : lvl.state === "locked" ? (
                        <Lock className="w-3.5 h-3.5" />
                      ) : null}
                      {lvl.doneCount}/{lvl.totalCount} selesai
                    </span>
                  </div>

                  <div
                    role="progressbar"
                    aria-valuenow={lvl.doneCount}
                    aria-valuemin={0}
                    aria-valuemax={lvl.totalCount}
                    className="h-3 rounded-full bg-brand-disabled overflow-hidden"
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isComplete ? "bg-brand-green" : "bg-brand-blue"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  {/* Compact question status row */}
                  {lvl.questions.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {lvl.questions.map((q) => {
                        if (!q.isUnlocked) {
                          return (
                            <span
                              key={q.levelQuestionId}
                              title={`Soal ${q.position} (Terkunci)`}
                              className="w-9 h-9 rounded-full bg-brand-disabled text-brand-muted-strong border border-brand-border flex items-center justify-center text-xs font-bold"
                            >
                              <Lock className="w-3.5 h-3.5" />
                            </span>
                          );
                        }

                        return (
                          <Link
                            key={q.levelQuestionId}
                            href={`/student/play/${q.levelQuestionId}`}
                            title={`Soal ${q.position} (${
                              q.isCompleted
                                ? `Selesai — ${q.bestScore} poin`
                                : q.isAttempted
                                  ? "Pernah dicoba"
                                  : "Terbuka"
                            })`}
                            className={`w-9 h-9 rounded-full border-2 flex items-center justify-center text-xs font-bold tabular-nums transition-transform hover:scale-105 ${
                              q.isCompleted
                                ? "bg-brand-green border-brand-green text-brand-text"
                                : q.isAttempted
                                  ? "bg-tint-yellow border-brand-yellow text-brand-text"
                                  : "bg-white border-brand-border text-brand-primary-ink hover:border-brand-primary"
                            }`}
                          >
                            {q.isCompleted ? (
                              <Check className="w-4 h-4" />
                            ) : q.isAttempted ? (
                              <CircleDot className="w-4 h-4" />
                            ) : (
                              q.position
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Play History */}
      <AttemptHistoryList history={progress.history} />
    </div>
  );
}

function ProgressSkeleton() {
  return (
    <div className="space-y-6 pb-8 animate-pulse">
      <div className="h-12 w-48 rounded-full bg-white/20" />
      <div className="h-20 rounded-3xl bg-white/15" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="h-24 rounded-[24px] bg-white/20" />
        <div className="h-24 rounded-[24px] bg-white/20" />
        <div className="h-24 rounded-[24px] bg-white/20" />
      </div>
      <div className="h-64 rounded-[28px] bg-white/20" />
    </div>
  );
}

export default function StudentProgressPage() {
  return (
    <Suspense fallback={<ProgressSkeleton />}>
      <StudentProgressContent />
    </Suspense>
  );
}
