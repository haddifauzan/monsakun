import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Layers, Lock } from "lucide-react";
import { getStudentSession } from "@/lib/student-session";
import { getPlayableLevelQuestionForStudent } from "@/lib/student-gameplay";
import { BookSticker } from "@/components/common/kawaii-stickers";
import { SoundLink } from "@/components/common/sound-link";
import { StudentBackButton } from "@/components/student/student-back-button";
import { GameplayBoard } from "@/components/gameplay/gameplay-board";

export const metadata: Metadata = {
  title: "Main MONSAKUN - Susun Kartu Cerita",
  description:
    "Susun 3 kartu kalimat menjadi soal cerita matematika yang cocok dengan rumus target.",
};

async function StudentPlayContent({
  params,
}: {
  params: Promise<{ levelQuestionId: string }>;
}) {
  const session = await getStudentSession();
  if (!session) {
    redirect("/join");
  }

  const { levelQuestionId } = await params;
  const result = await getPlayableLevelQuestionForStudent(
    session.id,
    session.classroomId,
    levelQuestionId
  );

  return (
    <div>
      <StudentBackButton href="/student/levels" label="Kembali ke Level" />

      {result.status === "not_found" ? (
        <div className="bg-white rounded-[28px] p-10 text-center border-2 border-brand-border shadow-[0_6px_0_rgba(51,51,68,0.12)] flex flex-col items-center">
          <BookSticker className="w-[76px] h-[76px] mb-3" />
          <h1 className="text-2xl font-bold text-brand-text">
            Soal tidak ditemukan
          </h1>
          <p className="text-base text-brand-muted-strong mt-1 mb-6">
            Soal ini mungkin sudah dipindahkan atau belum dipublikasikan oleh
            gurumu.
          </p>
          <SoundLink
            href="/student/levels"
            sound="back"
            className="h-12 px-7 rounded-full bg-brand-yellow text-brand-text font-bold text-lg inline-flex items-center gap-2 shadow-[0_4px_0_rgba(51,51,68,0.20)] student-btn"
          >
            <Layers className="w-5 h-5" />
            <span>Kembali ke Daftar Level</span>
          </SoundLink>
        </div>
      ) : result.status === "locked" ? (
        <div className="bg-white rounded-[28px] p-10 text-center border-2 border-brand-border shadow-[0_6px_0_rgba(51,51,68,0.12)] flex flex-col items-center">
          <div className="w-20 h-20 rounded-full bg-tint-yellow text-brand-yellow-ink flex items-center justify-center mb-4">
            <Lock className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-bold text-brand-text">
            Soal ini masih terkunci
          </h1>
          <p className="text-base text-brand-muted-strong mt-1 mb-6">
            {result.message}
          </p>
          <SoundLink
            href="/student/levels"
            sound="back"
            className="h-12 px-7 rounded-full bg-brand-yellow text-brand-text font-bold text-lg inline-flex items-center gap-2 shadow-[0_4px_0_rgba(51,51,68,0.20)] student-btn"
          >
            <Layers className="w-5 h-5" />
            <span>Pilih Soal yang Terbuka</span>
          </SoundLink>
        </div>
      ) : (
        <GameplayBoard
          key={result.data.levelQuestionId}
          question={result.data}
        />
      )}
    </div>
  );
}

function PlayBoardSkeleton() {
  return (
    <div className="space-y-5 pb-10 animate-pulse">
      <div className="h-12 w-48 rounded-full bg-white/20" />
      <div className="flex justify-between">
        <div className="h-9 w-44 rounded-full bg-white/20" />
        <div className="h-9 w-24 rounded-full bg-white/20" />
      </div>
      <div className="h-[520px] rounded-[28px] bg-white/20" />
    </div>
  );
}

export default function StudentPlayPage({
  params,
}: {
  params: Promise<{ levelQuestionId: string }>;
}) {
  return (
    <Suspense fallback={<PlayBoardSkeleton />}>
      <StudentPlayContent params={params} />
    </Suspense>
  );
}
