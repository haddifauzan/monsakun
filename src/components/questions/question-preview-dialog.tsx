"use client";

import { useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  GripVertical,
  KeyRound,
  Lightbulb,
  RotateCcw,
  X,
  XCircle,
} from "lucide-react";

export interface PreviewQuestionCard {
  id: string;
  code: string;
  content: string;
  position: number;
}

export interface PreviewQuestionItem {
  id: string;
  levelNumber: number;
  operationExpression: string;
  instruction: string;
  requiredSlots: number;
  hint: string | null;
  isDefault: boolean;
  cards: PreviewQuestionCard[];
  acceptedSequences: string[];
}

interface QuestionPreviewDialogProps {
  question: PreviewQuestionItem | null;
  onClose: () => void;
}

function InteractivePreviewBody({
  question,
}: {
  question: PreviewQuestionItem;
}) {
  const [slots, setSlots] = useState<(string | null)[]>([null, null, null]);
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<"idle" | "correct" | "wrong">(
    "idle"
  );
  const [showKeyAccordion, setShowKeyAccordion] = useState(false);

  const cardById = new Map(question.cards.map((c) => [c.id, c]));
  const cardByCode = new Map(question.cards.map((c) => [c.code, c]));
  const placedIds = new Set(slots.filter(Boolean) as string[]);
  const allFilled = slots.every((id) => id !== null);

  const placeCardInNextSlot = (cardId: string) => {
    if (placedIds.has(cardId)) return;
    const emptyIdx = slots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;
    const next = [...slots];
    next[emptyIdx] = cardId;
    setSlots(next);
    setFeedback("idle");
  };

  const placeCardAtSlot = (slotIdx: number, cardId: string) => {
    const next = [...slots];
    const existingIdx = next.indexOf(cardId);
    if (existingIdx !== -1) {
      next[existingIdx] = next[slotIdx];
    }
    next[slotIdx] = cardId;
    setSlots(next);
    setFeedback("idle");
  };

  const removeCardFromSlot = (slotIdx: number) => {
    const next = [...slots];
    next[slotIdx] = null;
    setSlots(next);
    setFeedback("idle");
  };

  const handleReset = () => {
    setSlots([null, null, null]);
    setFeedback("idle");
  };

  const handleCheckAnswer = () => {
    if (!allFilled) return;
    const submittedSig = slots
      .map((id) => (id ? cardById.get(id)?.code || "" : ""))
      .join("-");
    const isCorrect = question.acceptedSequences.includes(submittedSig);
    setFeedback(isCorrect ? "correct" : "wrong");
  };

  return (
    <div className="bg-[#A51BB4] p-4 sm:p-5 space-y-4">
      {/* Main White PlayBoard Card */}
      <div className="rounded-3xl bg-white p-5 sm:p-7 shadow-lg space-y-6">
        {/* Instruction & Target Formula Pill */}
        <div className="text-center space-y-3">
          <p className="font-sans text-sm sm:text-base font-semibold text-[#333344]">
            {question.instruction}
          </p>
          <div className="inline-flex items-center justify-center rounded-2xl bg-[#6827C7] px-7 py-3 shadow-sm">
            <span className="font-sans text-2xl sm:text-3xl font-bold tracking-wide text-white tabular-nums">
              {question.operationExpression}
            </span>
          </div>
        </div>

        {/* 2-Column Play Area: Slots (Left) + Story Cards (Right) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
          {/* Left Column: JAWABANMU */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-[#6827C7]">
                JAWABANMU
              </p>
              {slots.some(Boolean) && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#777788] hover:text-[#333344] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Kosongkan</span>
                </button>
              )}
            </div>

            <div className="space-y-3">
              {slots.map((cardId, idx) => {
                const card = cardId ? cardById.get(cardId) : null;
                return (
                  <div
                    key={idx}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (draggedCardId) {
                        placeCardAtSlot(idx, draggedCardId);
                        setDraggedCardId(null);
                      }
                    }}
                    onClick={() => card && removeCardFromSlot(idx)}
                    className={`min-h-[64px] rounded-2xl px-4 py-3 flex items-center gap-3 transition-all ${
                      card
                        ? "border-2 border-[#6827C7] bg-[#F7F5FC] cursor-pointer hover:bg-[#F3D9F6]/40"
                        : "border-2 border-dashed border-[#6827C7]/45 bg-[#F7F5FC]/70"
                    }`}
                  >
                    <span className="w-7 h-7 rounded-full bg-[#6827C7] text-white font-sans font-bold text-xs flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>

                    {card ? (
                      <div className="flex-1 flex items-center justify-between gap-2 min-w-0">
                        <p className="text-sm font-medium text-[#333344] leading-snug">
                          {card.content}
                        </p>
                        <X className="w-4 h-4 text-[#777788] shrink-0" />
                      </div>
                    ) : (
                      <span className="text-xs sm:text-sm text-[#777788]">
                        Taruh kartu di sini
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: KARTU CERITA */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-[#333344]">
                KARTU CERITA
              </p>
              <span className="text-[11px] text-[#777788]">
                Tarik atau ketuk kartu
              </span>
            </div>

            <div className="space-y-2.5">
              {question.cards.map((card) => {
                const isPlaced = placedIds.has(card.id);
                return (
                  <button
                    key={card.id}
                    type="button"
                    draggable={!isPlaced}
                    disabled={isPlaced}
                    onDragStart={() => setDraggedCardId(card.id)}
                    onDragEnd={() => setDraggedCardId(null)}
                    onClick={() => placeCardInNextSlot(card.id)}
                    className={`w-full text-left rounded-2xl border px-3.5 py-3 flex items-center gap-2.5 transition-all ${
                      isPlaced
                        ? "border-slate-200 bg-slate-100/80 text-[#777788] opacity-50 cursor-not-allowed"
                        : "border-slate-200 bg-white hover:border-[#6827C7] hover:bg-[#F7F5FC]/60 shadow-2xs cursor-pointer"
                    }`}
                  >
                    <GripVertical className="w-4 h-4 text-[#777788] shrink-0" />
                    <span className="text-sm font-medium text-[#333344] leading-snug">
                      {card.content}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Feedback Banner (Simulation Only) */}
        {feedback === "correct" && (
          <div className="rounded-2xl border border-[#19B98C]/40 bg-[#D5F4EA] px-4 py-3 flex items-center justify-center gap-2 text-sm font-bold text-[#0E7A5C]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Hebat! Susunan kartu sudah benar (Simulasi Preview).</span>
          </div>
        )}

        {feedback === "wrong" && (
          <div className="rounded-2xl border border-[#F45B5B]/40 bg-[#FDE0E0] px-4 py-3 flex items-center justify-center gap-2 text-sm font-bold text-[#C93636]">
            <XCircle className="w-4 h-4 shrink-0" />
            <span>
              Belum tepat. Coba periksa kembali urutan kartu atau lihat Kunci
              Jawaban di bawah.
            </span>
          </div>
        )}

        {/* Centered Check Answer Button */}
        <div className="flex justify-center pt-1">
          <button
            type="button"
            disabled={!allFilled}
            onClick={handleCheckAnswer}
            className={`h-11 px-7 rounded-full text-sm font-bold inline-flex items-center gap-2 transition-colors ${
              allFilled
                ? "bg-[#19B98C] text-white hover:bg-[#139c76] shadow-sm cursor-pointer"
                : "bg-[#F7F5FC] text-[#777788]/70 cursor-not-allowed"
            }`}
          >
            <span>Cek Jawaban</span>
            <Check className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Collapsible Teacher-Only Answer Key & Hint Accordion */}
      <div className="rounded-2xl bg-white overflow-hidden shadow-sm">
        <button
          type="button"
          onClick={() => setShowKeyAccordion((prev) => !prev)}
          className="w-full px-5 py-3.5 flex items-center justify-between text-xs sm:text-sm font-bold text-[#6827C7] hover:bg-[#F7F5FC]/70 transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <KeyRound className="w-4 h-4 shrink-0" />
            <span>Kunci Jawaban &amp; Petunjuk (Khusus Guru)</span>
          </span>
          {showKeyAccordion ? (
            <ChevronUp className="w-4 h-4 text-[#777788]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#777788]" />
          )}
        </button>

        {showKeyAccordion && (
          <div className="px-5 pb-5 pt-2 border-t border-slate-100 space-y-3">
            {/* Accepted Sequences */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#0E7A5C]">
                Kunci Jawaban Diterima ({question.acceptedSequences.length}{" "}
                Urutan):
              </p>
              {question.acceptedSequences.map((sig, idx) => {
                const codes = sig.split("-");
                return (
                  <div
                    key={sig}
                    className="rounded-xl bg-[#D5F4EA]/35 border border-[#19B98C]/30 p-3 space-y-1.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold text-[#777788]">
                        Alternatif {idx + 1}:
                      </span>
                      <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-[#D5F4EA] text-[#0E7A5C]">
                        {codes.join(" → ")}
                      </span>
                    </div>
                    <ol className="list-decimal list-inside text-xs text-[#333344] space-y-0.5">
                      {codes.map((code, sIdx) => (
                        <li key={`${sig}-${sIdx}`}>
                          <span className="font-mono font-semibold text-[#6827C7] mr-1">
                            [{code}]
                          </span>
                          {cardByCode.get(code)?.content || "—"}
                        </li>
                      ))}
                    </ol>
                  </div>
                );
              })}
            </div>

            {/* Hint */}
            {question.hint && (
              <div className="rounded-xl border border-[#FFC928]/60 bg-[#FFF3CC]/70 p-3 flex items-start gap-2 text-xs text-[#7A5700]">
                <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-[#D9A400]" />
                <div>
                  <p className="font-bold mb-0.5">Petunjuk (Hint)</p>
                  <p className="leading-relaxed">{question.hint}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function QuestionPreviewDialog({
  question,
  onClose,
}: QuestionPreviewDialogProps) {
  if (!question) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#333344]/60 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-2xl my-auto max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top White Modal Header matching prototype */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3 sticky top-0 bg-white z-10">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#A51BB4]">
              PREVIEW SOAL (MODE GURU — TIDAK MENYIMPAN ATTEMPT)
            </p>
            <p className="font-mono text-sm font-bold text-[#333344]">
              {question.operationExpression}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup preview"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#777788] hover:bg-slate-100 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Purple PlayBoard Preview */}
        <InteractivePreviewBody key={question.id} question={question} />
      </div>
    </div>
  );
}
