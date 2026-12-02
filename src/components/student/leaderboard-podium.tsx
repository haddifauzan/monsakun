import { Star, Trophy } from "lucide-react";
import type { ClassroomLeaderboardEntry } from "@/lib/progress-leaderboard";
import { TrophySticker } from "@/components/common/kawaii-stickers";

interface LeaderboardPodiumProps {
  entries: ClassroomLeaderboardEntry[];
  currentStudentId: string;
}

export function LeaderboardPodium({
  entries,
  currentStudentId,
}: LeaderboardPodiumProps) {
  if (entries.length === 0) {
    return (
      <section className="bg-white rounded-[32px] p-10 text-center border-2 border-brand-border shadow-[0_6px_0_rgba(51,51,68,0.12)] flex flex-col items-center">
        <TrophySticker className="w-20 h-20 mb-3" />
        <h2 className="text-2xl font-bold text-brand-text">
          Belum ada skor di kelas ini
        </h2>
        <p className="text-base text-brand-muted-strong mt-1">
          Ayo selesaikan soal pertama dan jadilah yang teratas!
        </p>
      </section>
    );
  }

  const top3 = entries.slice(0, 3);
  const podiumOrder =
    top3.length >= 2
      ? [top3[1], top3[0], top3[2]].filter(
          (item): item is ClassroomLeaderboardEntry => Boolean(item)
        )
      : top3;

  const selfEntry = entries.find((e) => e.studentId === currentStudentId);
  const selfIndex = entries.findIndex((e) => e.studentId === currentStudentId);

  return (
    <section className="bg-white rounded-[32px] p-6 sm:p-8 border-2 border-brand-border shadow-[0_6px_0_rgba(51,51,68,0.12)]">
      {/* Flat Top-3 Podium (design.md D.12) */}
      <div
        className={`grid gap-3 sm:gap-5 items-end max-w-2xl mx-auto pt-4 ${
          podiumOrder.length === 1
            ? "grid-cols-1 max-w-xs"
            : podiumOrder.length === 2
              ? "grid-cols-2 max-w-md"
              : "grid-cols-3"
        }`}
      >
        {podiumOrder.map((entry) => {
          const isFirst = entry.rank === 1;
          const isSecond = entry.rank === 2;
          const isSelf = entry.studentId === currentStudentId;

          const barHeight = isFirst
            ? "h-32 sm:h-36 bg-brand-yellow"
            : isSecond
              ? "h-24 sm:h-28 bg-tint-violet"
              : "h-20 sm:h-24 bg-tint-coral";
          const discColor = isFirst
            ? "bg-brand-yellow text-brand-text"
            : isSecond
              ? "bg-brand-violet text-white"
              : "bg-brand-coral text-white";

          return (
            <div
              key={entry.studentId}
              className="flex flex-col items-center text-center"
            >
              <div
                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full ${discColor} flex items-center justify-center font-bold text-xl sm:text-2xl mb-2 tabular-nums shadow-sm`}
              >
                #{entry.rank}
              </div>
              <p className="text-base sm:text-lg font-bold text-brand-text truncate max-w-full px-1">
                {entry.studentName} {isSelf ? "(Kamu)" : ""}
              </p>
              <p className="text-sm sm:text-base font-bold text-brand-primary-ink tabular-nums mb-2">
                {entry.totalScore} poin
              </p>
              <div
                className={`w-full rounded-t-2xl ${barHeight} flex items-center justify-center border-2 border-b-0 border-brand-border`}
              >
                {isFirst && <Trophy className="w-8 h-8 text-brand-text" />}
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Ranked List */}
      <div className="mt-8 pt-6 border-t-2 border-brand-border space-y-2.5">
        {entries.map((entry) => {
          const isSelf = entry.studentId === currentStudentId;
          return (
            <div
              key={entry.studentId}
              className={`p-4 rounded-2xl border-2 flex items-center justify-between gap-4 ${
                isSelf
                  ? "bg-tint-yellow border-brand-yellow"
                  : "bg-brand-bg/50 border-brand-border"
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-10 h-10 rounded-full bg-white border border-brand-border flex items-center justify-center font-bold text-lg tabular-nums shrink-0">
                  #{entry.rank}
                </span>
                <div className="min-w-0">
                  <p className="text-lg font-bold text-brand-text truncate">
                    {entry.studentName}
                    {isSelf && (
                      <span className="ml-2 px-2.5 py-0.5 rounded-full bg-brand-yellow text-brand-text text-xs font-bold">
                        Kamu
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-brand-muted-strong">
                    {entry.completedQuestions} soal selesai
                  </p>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 font-bold text-xl text-brand-text tabular-nums shrink-0">
                <Star className="w-5 h-5 text-brand-yellow fill-brand-yellow" />
                <span>{entry.totalScore}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pinned Self Summary when list is long */}
      {selfEntry && selfIndex >= 10 && (
        <div className="mt-5 p-4 rounded-2xl bg-tint-yellow border-2 border-brand-yellow flex items-center justify-between gap-3">
          <span className="font-bold text-base text-brand-text">
            Posisi Kamu: #{selfEntry.rank} ({selfEntry.studentName})
          </span>
          <span className="font-bold text-lg text-brand-text tabular-nums">
            {selfEntry.totalScore} poin
          </span>
        </div>
      )}
    </section>
  );
}
