import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getStudentSession } from "@/lib/student-session";
import { getStudentProgressSnapshot } from "@/lib/student-progress";
import { RainbowSticker } from "@/components/common/kawaii-stickers";
import { StudentBackButton } from "@/components/student/student-back-button";
import { StudentLevelPathList } from "@/components/student/level-path-card";

export const metadata: Metadata = {
  title: "Pilih Level — MONSAKUN",
  description:
    "Pilih level dan selesaikan soal cerita MONSAKUN secara berurutan.",
};

async function StudentLevelsContent() {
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
      <StudentBackButton href="/student/dashboard" label="Kembali ke Beranda" />

      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white">
            Pilih Level
          </h1>
          <p className="text-lg text-white/90 mt-1">
            Selesaikan semua soal di satu level untuk membuka level berikutnya!
          </p>
        </div>
        <div className="hidden sm:block" aria-hidden="true">
          <RainbowSticker className="w-16 h-16" />
        </div>
      </div>

      <StudentLevelPathList levels={snapshot.levels} />
    </div>
  );
}

function LevelsSkeleton() {
  return (
    <div className="space-y-6 pb-8 animate-pulse">
      <div className="h-12 w-48 rounded-full bg-white/20" />
      <div className="h-20 rounded-3xl bg-white/15" />
      <div className="space-y-4">
        <div className="h-32 rounded-[24px] bg-white/20" />
        <div className="h-32 rounded-[24px] bg-white/20" />
      </div>
    </div>
  );
}

export default function StudentLevelsPage() {
  return (
    <Suspense fallback={<LevelsSkeleton />}>
      <StudentLevelsContent />
    </Suspense>
  );
}
