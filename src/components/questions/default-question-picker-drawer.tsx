"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Check,
  Eye,
  Loader2,
  Plus,
  Search,
  X,
} from "lucide-react";
import { MAX_QUESTIONS_PER_LEVEL } from "@/lib/validations/level";
import {
  QuestionPreviewDialog,
  type PreviewQuestionItem,
} from "@/components/questions/question-preview-dialog";

interface DefaultQuestionPickerDrawerProps {
  levelId: string;
  levelNumber: number;
  currentQuestionCount: number;
  attachedQuestionIds: string[];
  defaultQuestions: PreviewQuestionItem[];
}

export function DefaultQuestionPickerDrawer({
  levelId,
  levelNumber,
  currentQuestionCount,
  attachedQuestionIds,
  defaultQuestions,
}: DefaultQuestionPickerDrawerProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [attachingId, setAttachingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewQuestion, setPreviewQuestion] =
    useState<PreviewQuestionItem | null>(null);

  const isFull = currentQuestionCount >= MAX_QUESTIONS_PER_LEVEL;
  const attachedSet = useMemo(
    () => new Set(attachedQuestionIds),
    [attachedQuestionIds]
  );

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase();
    return defaultQuestions.filter((q) => {
      if (!kw) return true;
      return (
        q.operationExpression.toLowerCase().includes(kw) ||
        q.instruction.toLowerCase().includes(kw) ||
        q.cards.some((c) => c.content.toLowerCase().includes(kw))
      );
    });
  }, [defaultQuestions, search]);

  const handleAttach = async (questionId: string) => {
    setError(null);
    setAttachingId(questionId);
    try {
      const res = await fetch(
        `/api/teacher/levels/${levelId}/questions/attach`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question_id: questionId }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyematkan soal ke level.");
        return;
      }
      router.refresh();
    } catch {
      setError("Terjadi kesalahan jaringan saat menyematkan soal.");
    } finally {
      setAttachingId(null);
    }
  };

  return (
    <>
      <button
        type="button"
        disabled={isFull}
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        title={
          isFull
            ? `Kuota maksimal ${MAX_QUESTIONS_PER_LEVEL} soal per level sudah penuh`
            : `Pilih soal bawaan Level ${levelNumber} dari Bank Soal`
        }
        className="h-9 px-4 rounded-xl bg-[#A51BB4] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#8c159a] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
      >
        <BookOpen className="w-3.5 h-3.5" />
        <span>
          {isFull ? "Kuota Soal Penuh (10/10)" : "Pilih dari Bank Soal"}
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#333344]/55"
          role="dialog"
          aria-modal="true"
          onClick={() => attachingId === null && setOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="p-5 border-b border-slate-200 flex items-start justify-between gap-3 shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-sans text-lg font-bold text-[#333344]">
                    Bank Soal Bawaan — Level {levelNumber}
                  </h2>
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-[#F3D9F6] text-[#7A1286]">
                    {currentQuestionCount}/{MAX_QUESTIONS_PER_LEVEL}
                  </span>
                </div>
                <p className="text-xs text-[#777788] mt-1">
                  Otomatis difilter khusus untuk soal bawaan Level{" "}
                  {levelNumber}. Pilih soal untuk disematkan ke level ini.
                </p>
              </div>
              <button
                type="button"
                disabled={attachingId !== null}
                onClick={() => setOpen(false)}
                aria-label="Tutup drawer"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#777788] hover:bg-slate-100 shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search & Error */}
            <div className="p-4 border-b border-slate-100 space-y-2.5 shrink-0 bg-[#F7F5FC]/60">
              <div className="relative">
                <Search className="w-4 h-4 text-[#777788] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari rumus atau kalimat kartu..."
                  className="h-9 pl-9 pr-3 rounded-xl border border-slate-200 bg-white text-sm w-full focus:outline-none focus:border-[#A51BB4]"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-[#F45B5B]/40 bg-[#FDE0E0]/60 px-3 py-2 text-xs font-medium text-[#C93636]">
                  {error}
                </div>
              )}

              {isFull && (
                <div className="rounded-xl border border-[#FFC928]/60 bg-[#FFF3CC]/70 px-3 py-2 text-xs font-medium text-[#9A7000]">
                  Level ini sudah mencapai batas maksimal{" "}
                  {MAX_QUESTIONS_PER_LEVEL} soal.
                </div>
              )}
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {filtered.length === 0 ? (
                <p className="text-center text-sm text-[#777788] py-10">
                  Tidak ada soal bawaan Level {levelNumber} yang cocok.
                </p>
              ) : (
                filtered.map((q) => {
                  const isAttached = attachedSet.has(q.id);
                  const isAttaching = attachingId === q.id;

                  return (
                    <div
                      key={q.id}
                      className={`p-4 rounded-xl border space-y-2.5 transition-colors ${
                        isAttached
                          ? "bg-[#D5F4EA]/25 border-[#19B98C]/40"
                          : "bg-white border-slate-200 hover:border-[#A51BB4]/40"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono font-bold text-base text-[#6827C7]">
                              {q.operationExpression}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-[#F7F5FC] border border-slate-200 text-[11px] font-semibold text-[#777788]">
                              {q.cards.length} Opsi Kartu
                            </span>
                            {q.acceptedSequences[0] && (
                              <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-[#D5F4EA] text-[#0E7A5C]">
                                Kunci: {q.acceptedSequences.join(" / ")}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#777788] leading-relaxed">
                            {q.instruction}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setPreviewQuestion(q)}
                          className="h-8 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-[#333344] inline-flex items-center gap-1.5 hover:bg-slate-50 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Preview</span>
                        </button>

                        {isAttached ? (
                          <span className="h-8 px-3 rounded-lg bg-[#D5F4EA] text-[#0E7A5C] text-xs font-semibold inline-flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5" />
                            <span>Terpasang</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={isFull || attachingId !== null}
                            onClick={() => handleAttach(q.id)}
                            className="h-8 px-3.5 rounded-lg bg-[#A51BB4] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#8c159a] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                          >
                            {isAttaching ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>Menyematkan...</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                <span>Sematkan</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-200 flex items-center justify-between bg-white shrink-0">
              <p className="text-xs text-[#777788]">
                Terpasang:{" "}
                <strong className="text-[#333344]">
                  {currentQuestionCount} / {MAX_QUESTIONS_PER_LEVEL}
                </strong>{" "}
                soal
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-9 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-[#333344] hover:bg-slate-50 cursor-pointer"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}

      <QuestionPreviewDialog
        question={previewQuestion}
        onClose={() => setPreviewQuestion(null)}
      />
    </>
  );
}
