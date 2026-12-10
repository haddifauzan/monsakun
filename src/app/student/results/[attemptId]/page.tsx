import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ArrowRight, Check, Home, Layers, RotateCcw } from "lucide-react";
import { getStudentSession } from "@/lib/student-session";
import { getStudentAttemptResult } from "@/lib/student-gameplay";
import {
  BookSticker,
  ClipboardSticker,
  StarSticker,
  TrophySticker,
} from "@/components/common/kawaii-stickers";
import { SoundLink } from "@/components/common/sound-link";
import { StudentBackButton } from "@/components/student/student-back-button";

export const metadata: Metadata = {
  title: "Hasil Pengerjaan - MONSAKUN",
  description:
    "Lihat ringkasan hasil pengerjaan dan susunan kartu ceritamu di MONSAKUN.",
};

async function StudentResultContent({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const session = await getStudentSession();
  if (!session) {
    redirect("/join");
  }

  const { attemptId } = await params;
  const result = await getStudentAttemptResult(
    session.id,
    session.classroomId,
    attemptId
  );

  if (!result) {
    return (
      <div>
        <StudentBackButton href="/student/levels" label="Kembali ke Level" />
        <div className="bg-white rounded-[28px] p-10 text-center border-2 border-brand-border shadow-[0_6px_0_rgba(51,51,68,0.12)] flex flex-col items-center">
          <BookSticker className="w-[76px] h-[76px] mb-3" />
          <h1 className="text-2xl font-bold text-brand-text">
            Hasil pengerjaan tidak ditemukan
          </h1>
          <p className="text-base text-brand-muted-strong mt-1 mb-6">
            Data hasil ini tidak tersedia atau bukan milik sesimu.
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
      </div>
    );
  }

  const submittedTime = new Date(result.submittedAt).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="pb-10">
      <StudentBackButton href="/student/levels" label="Kembali ke Level" />

      <div
        className={`bg-white rounded-[28px] border-2 shadow-[0_6px_0_rgba(51,51,68,0.12)] p-6 sm:p-8 ${
          result.isCorrect ? "border-brand-green" : "border-brand-coral"
        }`}
      >
        {/* Top Result Summary */}
        <div className="text-center">
          <div
            className={`w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center ${
              result.isCorrect ? "bg-tint-green" : "bg-tint-coral"
            }`}
          >
            {result.isCorrect ? (
              result.levelCompleted ? (
                <TrophySticker className="w-[68px] h-[68px]" />
              ) : (
                <StarSticker className="w-[68px] h-[68px]" />
              )
            ) : (
              <ClipboardSticker className="w-[68px] h-[68px]" />
            )}
          </div>

          <div
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full font-bold text-lg mb-3 ${
              result.isCorrect
                ? "bg-brand-green text-brand-text"
                : "bg-tint-coral text-brand-coral-ink border border-brand-coral"
            }`}
          >
            {result.isCorrect ? (
              <>
                <Check className="w-5 h-5" />
                <span>Benar! Hebat!</span>
              </>
            ) : (
              <>
                <RotateCcw className="w-5 h-5" />
                <span>Belum Tepat</span>
              </>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-brand-text">
            Level {result.levelNumber} • Soal {result.questionPosition}/
            {result.totalInLevel}
          </h1>
          <p className="text-sm text-brand-muted-strong mt-1">
            {result.levelTitle} • {submittedTime}
          </p>

          {/* Operation badge & score */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <span className="inline-flex items-center px-5 py-2 rounded-2xl bg-[#6827C7] text-white font-bold text-xl tabular-nums">
              {result.operationExpression}
            </span>

            {result.isCorrect ? (
              result.isReplay ? (
                <span className="inline-flex items-center px-4 py-2 rounded-2xl bg-brand-bg text-brand-muted-strong font-semibold text-base">
                  Latihan ulang (poin tidak bertambah)
                </span>
              ) : (
                <span className="inline-flex items-center px-5 py-2 rounded-2xl bg-tint-yellow text-brand-text font-bold text-xl tabular-nums">
                  +{result.scoreAwarded} poin
                </span>
              )
            ) : (
              <span className="inline-flex items-center px-4 py-2 rounded-2xl bg-tint-coral text-brand-coral-ink font-semibold text-base">
                Coba susun lagi, ya!
              </span>
            )}
          </div>
        </div>

        {/* Read-only Student's Submitted Story */}
        <div className="mt-8 pt-6 border-t-2 border-brand-border">
          <h2 className="text-base font-bold uppercase tracking-wide text-[#6827C7] mb-3">
            Susunan Ceritamu
          </h2>
          <div className="space-y-3">
            {result.submittedSentences.map((sentence, idx) => (
              <div
                key={`${sentence.id}-${idx}`}
                className={`rounded-[20px] p-4 border-2 flex items-center gap-3 ${
                  result.isCorrect
                    ? "bg-tint-green/60 border-brand-green/60"
                    : "bg-brand-bg border-brand-border"
                }`}
              >
                <span
                  className={`w-9 h-9 rounded-full font-bold text-lg flex items-center justify-center shrink-0 tabular-nums ${
                    result.isCorrect
                      ? "bg-brand-green text-brand-text"
                      : "bg-[#6827C7] text-white"
                  }`}
                >
                  {idx + 1}
                </span>
                <p className="text-lg font-medium text-brand-text leading-snug">
                  {sentence.content}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row flex-wrap gap-3 justify-center">
          {result.isCorrect && result.nextLevelQuestionId && (
            <SoundLink
              href={`/student/play/${result.nextLevelQuestionId}`}
              sound="click"
              className="h-14 px-8 rounded-full bg-brand-yellow text-brand-text font-bold text-lg inline-flex items-center justify-center gap-2 shadow-[0_4px_0_rgba(51,51,68,0.20)] student-btn"
            >
              <span>Soal Berikutnya</span>
              <ArrowRight className="w-5 h-5" />
            </SoundLink>
          )}

          <SoundLink
            href={`/student/play/${result.levelQuestionId}`}
            sound="select"
            className={`h-14 px-7 rounded-full font-bold text-lg inline-flex items-center justify-center gap-2 ${
              result.isCorrect
                ? "border-2 border-brand-border bg-white text-brand-text hover:bg-brand-bg transition-colors"
                : "bg-brand-yellow text-brand-text shadow-[0_4px_0_rgba(51,51,68,0.20)] student-btn"
            }`}
          >
            <RotateCcw className="w-5 h-5" />
            <span>{result.isCorrect ? "Mainkan Lagi" : "Coba Lagi"}</span>
          </SoundLink>

          <SoundLink
            href="/student/levels"
            sound="back"
            className="h-14 px-7 rounded-full border-2 border-brand-border bg-white text-brand-text font-bold text-lg inline-flex items-center justify-center gap-2 hover:bg-brand-bg transition-colors"
          >
            <Layers className="w-5 h-5" />
            <span>Kembali ke Level</span>
          </SoundLink>

          <SoundLink
            href="/student/dashboard"
            sound="back"
            className="h-14 px-7 rounded-full border-2 border-brand-border bg-white text-brand-text font-bold text-lg inline-flex items-center justify-center gap-2 hover:bg-brand-bg transition-colors"
          >
            <Home className="w-5 h-5" />
            <span>Beranda</span>
          </SoundLink>
        </div>
      </div>
    </div>
  );
}

function ResultSkeleton() {
  return (
    <div className="space-y-5 pb-10 animate-pulse">
      <div className="h-12 w-48 rounded-full bg-white/20" />
      <div className="h-[460px] rounded-[28px] bg-white/20" />
    </div>
  );
}

export default function StudentResultPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  return (
    <Suspense fallback={<ResultSkeleton />}>
      <StudentResultContent params={params} />
    </Suspense>
  );
}
