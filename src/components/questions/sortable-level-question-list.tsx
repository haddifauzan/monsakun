"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Eye, Lightbulb, Loader2, Pencil, Trash2 } from "lucide-react";
import {
  MAX_QUESTIONS_PER_LEVEL,
  MIN_QUESTIONS_PER_LEVEL,
} from "@/lib/validations/level";
import {
  QuestionPreviewDialog,
  type PreviewQuestionItem,
} from "@/components/questions/question-preview-dialog";

export interface AttachedLevelQuestionItem {
  levelQuestionId: string;
  position: number;
  question: PreviewQuestionItem;
}

interface SortableLevelQuestionListProps {
  classroomId: string;
  levelId: string;
  levelNumber: number;
  initialItems: AttachedLevelQuestionItem[];
}

export function SortableLevelQuestionList({
  classroomId,
  levelId,
  levelNumber,
  initialItems,
}: SortableLevelQuestionListProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [previewQuestion, setPreviewQuestion] =
    useState<PreviewQuestionItem | null>(null);
  const [detachTarget, setDetachTarget] =
    useState<AttachedLevelQuestionItem | null>(null);
  const [detaching, setDetaching] = useState(false);

  const handleConfirmDetach = async () => {
    if (!detachTarget) return;
    setError(null);
    setNotice(null);
    setDetaching(true);
    try {
      const res = await fetch(
        `/api/teacher/levels/${levelId}/questions/${detachTarget.levelQuestionId}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal melepas soal dari level.");
        setDetachTarget(null);
        return;
      }
      setDetachTarget(null);
      if (data.revertedToDraft) {
        setNotice(
          `Soal berhasil dilepas. Karena jumlah soal kurang dari ${MIN_QUESTIONS_PER_LEVEL}, status level otomatis dikembalikan ke Draft.`
        );
      }
      router.refresh();
    } catch {
      setError("Terjadi kesalahan jaringan saat melepas soal.");
    } finally {
      setDetaching(false);
    }
  };

  if (initialItems.length === 0) {
    return (
      <div className="rounded-xl border-2 border-dashed border-slate-200 bg-[#F7F5FC]/50 p-8 text-center space-y-2.5">
        <BookOpen className="w-9 h-9 text-[#777788] mx-auto opacity-60" />
        <h3 className="font-sans text-base font-bold text-[#333344]">
          Belum ada soal di Level {levelNumber}
        </h3>
        <p className="text-xs text-[#777788] max-w-md mx-auto leading-relaxed">
          Klik <strong>Pilih dari Bank Soal</strong> di atas untuk menyematkan
          minimal {MIN_QUESTIONS_PER_LEVEL} soal (maksimal{" "}
          {MAX_QUESTIONS_PER_LEVEL} soal) agar level ini dapat dipublikasikan ke
          siswa.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error && (
        <div className="rounded-xl border border-[#F45B5B]/40 bg-[#FDE0E0]/60 px-3.5 py-2.5 text-xs font-medium text-[#C93636] flex items-center justify-between gap-2">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="underline font-semibold cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-[#FFC928]/60 bg-[#FFF3CC]/70 px-3.5 py-2.5 text-xs font-medium text-[#9A7000] flex items-center justify-between gap-2">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="underline font-semibold cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      <div className="space-y-2.5">
        {initialItems.map((item, idx) => {
          const q = item.question;
          return (
            <div
              key={item.levelQuestionId}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 bg-[#F7F5FC] hover:border-slate-300 transition-colors"
            >
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                <span className="w-7 h-7 rounded-lg bg-white border border-slate-200 font-mono text-xs font-bold text-[#6827C7] flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>

                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-bold text-sm text-[#6827C7]">
                      {q.operationExpression}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        q.isDefault
                          ? "bg-[#DCEBFC] text-[#2264B5]"
                          : "bg-[#E9DEFA] text-[#6827C7]"
                      }`}
                    >
                      {q.isDefault ? "Soal Bawaan" : "Soal Mandiri"}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-semibold text-[#333344]">
                      {q.cards.length} Opsi Kartu
                    </span>
                    {q.hint && (
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFC928] text-[#333344] text-[11px] font-bold"
                        title={q.hint}
                      >
                        <Lightbulb className="w-3 h-3" />
                        <span>Hint</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#333344] line-clamp-2">
                    {q.instruction}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                {!q.isDefault && (
                  <Link
                    href={`/teacher/classrooms/${classroomId}/levels/${levelId}/questions/${q.id}/edit`}
                    className="h-8 px-3 rounded-lg border border-[#6827C7]/40 bg-white text-xs font-semibold text-[#6827C7] inline-flex items-center gap-1.5 hover:bg-[#EFEAF9]"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={() => setPreviewQuestion(q)}
                  className="h-8 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-[#333344] inline-flex items-center gap-1.5 hover:bg-slate-50 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </button>

                <button
                  type="button"
                  disabled={detaching}
                  onClick={() => setDetachTarget(item)}
                  title="Lepas soal dari level ini"
                  aria-label="Lepas soal dari level ini"
                  className="w-8 h-8 rounded-lg border border-[#F45B5B]/40 bg-white text-[#C93636] hover:bg-[#FDE0E0] flex items-center justify-center cursor-pointer disabled:opacity-40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <QuestionPreviewDialog
        question={previewQuestion}
        onClose={() => setPreviewQuestion(null)}
      />

      {/* Detach Confirmation Modal */}
      {detachTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#333344]/55"
          role="dialog"
          aria-modal="true"
          onClick={() => !detaching && setDetachTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1.5">
              <h3 className="font-sans text-lg font-bold text-[#333344]">
                Lepas Soal dari Level {levelNumber}?
              </h3>
              <p className="text-sm text-[#777788] leading-relaxed">
                Soal{" "}
                <strong className="font-mono text-[#6827C7]">
                  {detachTarget.question.operationExpression}
                </strong>{" "}
                akan dilepas dari level ini (soal bawaan di Bank Soal tidak ikut
                terhapus).
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={detaching}
                onClick={() => setDetachTarget(null)}
                className="h-9 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-[#777788] hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={detaching}
                onClick={handleConfirmDetach}
                className="h-9 px-4 rounded-xl bg-[#F45B5B] text-white text-xs font-semibold hover:bg-[#d94444] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {detaching && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Ya, Lepas Soal</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
