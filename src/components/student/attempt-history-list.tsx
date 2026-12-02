"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, RotateCcw } from "lucide-react";
import type { StudentAttemptHistoryItem } from "@/lib/progress-leaderboard";
import { ClipboardSticker } from "@/components/common/kawaii-stickers";

interface AttemptHistoryListProps {
  history: StudentAttemptHistoryItem[];
}

const PAGE_SIZE = 10;

function formatAttemptTime(iso: string): string {
  return new Date(iso).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AttemptHistoryList({ history }: AttemptHistoryListProps) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const visibleItems = history.slice(0, visibleCount);
  const hasMore = visibleCount < history.length;

  return (
    <section className="bg-white rounded-[28px] p-6 border-2 border-brand-border shadow-[0_6px_0_rgba(51,51,68,0.12)]">
      <h2 className="text-2xl font-bold text-brand-text mb-4">
        Riwayat Mainku
      </h2>

      {history.length === 0 ? (
        <div className="py-8 text-center flex flex-col items-center">
          <ClipboardSticker className="w-16 h-16 mb-2" />
          <p className="text-lg text-brand-muted-strong">
            Belum ada riwayat pengerjaan.
          </p>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-brand-border">
            {visibleItems.map((item) => (
              <li
                key={item.attemptId}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      item.isCorrect
                        ? "bg-tint-green text-brand-green-ink"
                        : "bg-tint-coral text-brand-coral-ink"
                    }`}
                  >
                    {item.isCorrect ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <RotateCcw className="w-5 h-5" />
                    )}
                  </span>

                  <div className="min-w-0">
                    <p className="text-lg font-semibold text-brand-text truncate">
                      Level {item.levelNumber} • Soal {item.questionPosition}
                      {item.operationExpression
                        ? ` (${item.operationExpression})`
                        : ""}
                    </p>
                    <p className="text-sm text-brand-muted-strong">
                      {item.isCorrect ? "Benar" : "Belum tepat"} •{" "}
                      {formatAttemptTime(item.submittedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 self-end sm:self-center shrink-0">
                  <span className="text-lg font-bold tabular-nums text-brand-primary-ink mr-1">
                    {item.scoreAwarded > 0 ? `+${item.scoreAwarded} poin` : "—"}
                  </span>

                  <Link
                    href={`/student/results/${item.attemptId}`}
                    className="h-10 px-4 rounded-full bg-brand-bg border border-brand-border text-sm font-bold text-brand-text inline-flex items-center hover:bg-tint-violet transition-colors"
                  >
                    Hasil
                  </Link>

                  <Link
                    href={`/student/play/${item.levelQuestionId}`}
                    className="h-10 px-4 rounded-full border-2 border-brand-border text-sm font-bold text-brand-text inline-flex items-center hover:bg-brand-bg transition-colors"
                  >
                    Main Lagi
                  </Link>
                </div>
              </li>
            ))}
          </ul>

          {hasMore && (
            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="h-11 px-6 rounded-full border-2 border-brand-border bg-white text-brand-text font-bold text-base inline-flex items-center gap-2 hover:bg-brand-bg transition-colors cursor-pointer"
              >
                <span>Lihat lebih banyak</span>
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
