import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckCircle2, Star, Target } from "lucide-react";
import { getStudentSession } from "@/lib/student-session";
import { getStudentProgressSnapshot } from "@/lib/student-progress";
import {
  CloudSticker,
  FlowerSticker,
  StarSticker,
} from "@/components/common/kawaii-stickers";
import { ContinuePlayingStrip } from "@/components/student/continue-playing-strip";
import { StudentMenuGrid } from "@/components/student/student-menu-grid";

export const metadata: Metadata = {
  title: "Beranda Siswa — MONSAKUN",
  description:
    "Pilih level, lanjutkan menyusun soal cerita matematika, dan pantau poin kelasmu di MONSAKUN.",
};

async function StudentDashboardContent() {
  const session = await getStudentSession();
  if (!session) {
    redirect("/join");
  }

  const snapshot = await getStudentProgressSnapshot(
    session.id,
    session.classroomId
  );

  return (
    <div className="space-y-6 pb-8">
      {/* Welcome Row on Purple Canvas (design.md D.2) */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-violet text-white text-sm font-semibold mb-2">
            <span>{session.classroomName}</span>
          </div>
          <h1 className="text-3xl sm:text-[42px] font-bold text-white leading-tight">
            Halo, {session.name}!
          </h1>
          <p className="text-lg sm:text-xl text-white/90 mt-1">
            Ayo susun soal cerita matematika hari ini!
          </p>
        </div>

        {/* Decorative welcome stickers (max 3, hidden on small phones) */}
        <div className="hidden sm:flex items-center gap-3" aria-hidden="true">
          <CloudSticker className="w-[58px] h-[58px]" />
          <StarSticker className="w-[62px] h-[62px]" />
          <FlowerSticker className="w-[54px] h-[54px]" />
        </div>
      </section>

      {/* Continue Playing Strip */}
      <ContinuePlayingStrip
        publishedLevelsCount={snapshot.publishedLevelsCount}
        allCompleted={snapshot.allCompleted}
        activeLevelNumber={snapshot.activeLevelNumber}
        completedQuestions={snapshot.completedQuestions}
        continueTarget={snapshot.continueTarget}
      />

      {/* White Rounded Panel holding 2x2 Grid of Menu Tiles */}
      <StudentMenuGrid
        hasPublishedLevels={snapshot.publishedLevelsCount > 0}
        nextLevelQuestionId={snapshot.continueTarget?.levelQuestionId ?? null}
      />

      {/* Progress Summary Row: 3 Stat Chips */}
      <section
        aria-label="Ringkasan Progres"
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        <div className="bg-white rounded-2xl px-5 py-4 border-2 border-brand-border shadow-[0_6px_0_rgba(51,51,68,0.12)] flex items-center gap-3.5">
          <span className="w-12 h-12 rounded-full bg-tint-yellow text-brand-yellow-ink flex items-center justify-center shrink-0">
            <Star className="w-6 h-6 fill-current" />
          </span>
          <div>
            <p className="text-sm font-medium text-brand-muted-strong">
              Total Poin
            </p>
            <p className="text-2xl font-bold text-brand-text tabular-nums">
              {snapshot.totalScore} poin
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl px-5 py-4 border-2 border-brand-border shadow-[0_6px_0_rgba(51,51,68,0.12)] flex items-center gap-3.5">
          <span className="w-12 h-12 rounded-full bg-tint-green text-brand-green-ink flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </span>
          <div>
            <p className="text-sm font-medium text-brand-muted-strong">
              Soal Selesai
            </p>
            <p className="text-2xl font-bold text-brand-text tabular-nums">
              {snapshot.completedQuestions} soal
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl px-5 py-4 border-2 border-brand-border shadow-[0_6px_0_rgba(51,51,68,0.12)] flex items-center gap-3.5">
          <span className="w-12 h-12 rounded-full bg-tint-blue text-brand-blue-ink flex items-center justify-center shrink-0">
            <Target className="w-6 h-6" />
          </span>
          <div>
            <p className="text-sm font-medium text-brand-muted-strong">
              Level Aktif
            </p>
            <p className="text-2xl font-bold text-brand-text tabular-nums">
              {snapshot.publishedLevelsCount > 0
                ? `Level ${snapshot.activeLevelNumber}`
                : "Belum ada"}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 pb-8 animate-pulse">
      <div className="h-24 rounded-3xl bg-white/15" />
      <div className="h-28 rounded-[24px] bg-white/20" />
      <div className="h-80 rounded-[32px] bg-white/20" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="h-20 rounded-2xl bg-white/20" />
        <div className="h-20 rounded-2xl bg-white/20" />
        <div className="h-20 rounded-2xl bg-white/20" />
      </div>
    </div>
  );
}

export default function StudentDashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <StudentDashboardContent />
    </Suspense>
  );
}
