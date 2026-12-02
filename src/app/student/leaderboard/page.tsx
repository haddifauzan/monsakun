import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getStudentSession } from "@/lib/student-session";
import { getClassroomLeaderboard } from "@/lib/progress-leaderboard";
import { TrophySticker } from "@/components/common/kawaii-stickers";
import { StudentBackButton } from "@/components/student/student-back-button";
import { LeaderboardPodium } from "@/components/student/leaderboard-podium";

export const metadata: Metadata = {
  title: "Papan Skor Kelas — MONSAKUN",
  description: "Lihat peringkat poin teman-teman sekelasmu di MONSAKUN.",
};

async function StudentLeaderboardContent() {
  const session = await getStudentSession();
  if (!session) {
    redirect("/join");
  }

  const entries = await getClassroomLeaderboard(session.classroomId);

  return (
    <div className="space-y-6 pb-8">
      <StudentBackButton href="/student/dashboard" label="Kembali ke Beranda" />

      <div className="flex items-center justify-between gap-4">
        <div>
          <span className="inline-block px-3.5 py-1 rounded-full bg-brand-violet text-white text-sm font-bold mb-2">
            Papan skor {session.classroomName}
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-white">
            Papan Skor Kelas
          </h1>
        </div>
        <div className="hidden sm:block" aria-hidden="true">
          <TrophySticker className="w-16 h-16" />
        </div>
      </div>

      <LeaderboardPodium entries={entries} currentStudentId={session.id} />
    </div>
  );
}

function LeaderboardSkeleton() {
  return (
    <div className="space-y-6 pb-8 animate-pulse">
      <div className="h-12 w-48 rounded-full bg-white/20" />
      <div className="h-20 rounded-3xl bg-white/15" />
      <div className="h-96 rounded-[32px] bg-white/20" />
    </div>
  );
}

export default function StudentLeaderboardPage() {
  return (
    <Suspense fallback={<LeaderboardSkeleton />}>
      <StudentLeaderboardContent />
    </Suspense>
  );
}
