"use client";

import { useState } from "react";
import {
  Check,
  CheckCircle2,
  GripVertical,
  Lightbulb,
  RotateCcw,
  X,
  XCircle,
} from "lucide-react";

export interface PreviewCard {
  code: string;
  content: string;
}

interface LiveQuestionPreviewProps {
  operationExpression: string;
  instruction: string;
  cards: PreviewCard[];
  acceptedSequences: string[][];
  hint: string;
}

export function LiveQuestionPreview({
  operationExpression,
  instruction,
  cards,
  acceptedSequences,
  hint,
}: LiveQuestionPreviewProps) {
  const [slots, setSlots] = useState<(string | null)[]>([null, null, null]);
  const [draggedCode, setDraggedCode] = useState<string | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<number | null>(null);
  const [checkResult, setCheckResult] = useState<"idle" | "correct" | "wrong">(
    "idle"
  );
  const [showHint, setShowHint] = useState(false);

  const cardMap = new Map<string, PreviewCard>(
    cards.map((card) => [card.code, card])
  );

  // Prune any slot whose card was removed from the form without needing useEffect
  const safeSlots = slots.map((code) =>
    code && cardMap.has(code) ? code : null
  );
  const usedCodes = new Set(safeSlots.filter((c): c is string => Boolean(c)));
  const availableCards = cards.filter((c) => !usedCodes.has(c.code));
  const allFilled = safeSlots.every((c) => c !== null);

  function resetFeedback() {
    if (checkResult !== "idle") setCheckResult("idle");
    if (showHint) setShowHint(false);
  }

  function handleTapCard(code: string) {
    const emptyIdx = safeSlots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;
    const next = [...safeSlots];
    next[emptyIdx] = code;
    setSlots(next);
    resetFeedback();
  }

  function handleRemoveFromSlot(slotIdx: number) {
    const next = [...safeSlots];
    next[slotIdx] = null;
    setSlots(next);
    resetFeedback();
  }

  function handleDropOnSlot(slotIdx: number, code: string) {
    if (!code || !cardMap.has(code)) return;
    const next = safeSlots.map((c) => (c === code ? null : c));
    next[slotIdx] = code;
    setSlots(next);
    setDraggedCode(null);
    setDragOverSlot(null);
    resetFeedback();
  }

  function handleCheckAnswer() {
    if (!allFilled) return;
    const signature = safeSlots.join("-");
    const validSignatures = new Set(
      acceptedSequences.map((seq) => seq.join("-"))
    );
    if (validSignatures.has(signature)) {
      setCheckResult("correct");
      setShowHint(false);
    } else {
      setCheckResult("wrong");
    }
  }

  function handleResetBoard() {
    setSlots([null, null, null]);
    setCheckResult("idle");
    setShowHint(false);
  }

  return (
    <div className="space-y-3 xl:sticky xl:top-20">
      {/* Header matching prototype */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[#A51BB4]">
          LIVE PREVIEW (TAMPILAN SISWA)
        </span>
        <span className="text-xs font-medium text-[#6B6780]">
          Interaktif: coba susun 3 kartu &amp; cek jawaban
        </span>
      </div>

      {/* Solid Purple Outer Frame */}
      <div className="rounded-[32px] bg-[#A51BB4] p-3.5 sm:p-4 shadow-xl">
        <div className="rounded-[24px] bg-white p-5 sm:p-6 space-y-5">
          {/* Instruction & Formula Pill */}
          <div className="flex flex-col items-center text-center space-y-3">
            <h3 className="font-fredoka text-lg sm:text-xl font-bold text-[#333344] leading-snug max-w-md">
              {instruction.trim() ||
                "Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus"}
            </h3>
            <div className="inline-flex items-center justify-center rounded-2xl bg-[#6827C7] px-7 py-2.5 text-white shadow-md">
              <span className="font-fredoka text-2xl sm:text-3xl font-bold tracking-wide tabular-nums">
                {operationExpression.trim() || "15 + 12 = ?"}
              </span>
            </div>
          </div>

          {/* 2-Column PlayBoard */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            {/* Left: JAWABANMU (3 Slots) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#6827C7]">
                  JAWABANMU
                </span>
                {usedCodes.size > 0 && (
                  <button
                    type="button"
                    onClick={handleResetBoard}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6B6780] hover:text-[#333344] transition-colors"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                {safeSlots.map((code, idx) => {
                  const card = code ? cardMap.get(code) : null;
                  const isOver = dragOverSlot === idx;
                  return (
                    <div
                      key={idx}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (dragOverSlot !== idx) setDragOverSlot(idx);
                      }}
                      onDragLeave={() => {
                        if (dragOverSlot === idx) setDragOverSlot(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const dropped =
                          e.dataTransfer.getData("text/plain") ||
                          draggedCode ||
                          "";
                        handleDropOnSlot(idx, dropped);
                      }}
                      onClick={() => {
                        if (card) handleRemoveFromSlot(idx);
                      }}
                      role={card ? "button" : undefined}
                      tabIndex={card ? 0 : undefined}
                      onKeyDown={(e) => {
                        if (card && (e.key === "Enter" || e.key === " ")) {
                          e.preventDefault();
                          handleRemoveFromSlot(idx);
                        }
                      }}
                      className={`min-h-[72px] rounded-2xl p-3 transition-all flex items-center gap-3 ${
                        card
                          ? "border-2 border-[#6827C7] bg-white shadow-sm cursor-pointer hover:bg-[#FAF7FD]"
                          : isOver
                          ? "border-2 border-dashed border-[#6827C7] bg-[#EFE5FA]"
                          : "border-2 border-dashed border-[#A51BB4]/45 bg-[#F8F3FC]"
                      }`}
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#6827C7] font-fredoka text-xs font-bold text-white">
                        {idx + 1}
                      </span>
                      {card ? (
                        <>
                          <p className="flex-1 text-xs sm:text-[13px] font-medium text-[#333344] leading-snug">
                            {card.content.trim() || `(Kartu ${card.code} kosong)`}
                          </p>
                          <span
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F4F1F8] text-[#6B6780] hover:bg-[#F45B5B] hover:text-white transition-colors"
                            title="Keluarkan kartu dari slot"
                          >
                            <X className="h-3.5 w-3.5" />
                          </span>
                        </>
                      ) : (
                        <span className="text-xs font-semibold text-[#7A6B94]">
                          Taruh kartu di sini
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: KARTU CERITA */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#333344]">
                  KARTU CERITA
                </span>
                <span className="text-[11px] font-medium text-[#6B6780]">
                  Tarik atau ketuk kartu
                </span>
              </div>

              <div className="space-y-2">
                {availableCards.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#E5E2EE] bg-[#FAF9FC] p-4 text-center text-xs text-[#6B6780]">
                    Semua kartu telah ditaruh ke slot jawaban.
                  </div>
                ) : (
                  availableCards.map((card) => (
                    <button
                      key={card.code}
                      type="button"
                      draggable
                      onDragStart={(e) => {
                        setDraggedCode(card.code);
                        e.dataTransfer.setData("text/plain", card.code);
                      }}
                      onDragEnd={() => {
                        setDraggedCode(null);
                        setDragOverSlot(null);
                      }}
                      onClick={() => handleTapCard(card.code)}
                      className="w-full rounded-2xl border border-[#E5E2EE] bg-white p-3 text-left shadow-xs hover:border-[#A51BB4] hover:shadow-sm transition-all flex items-center gap-2.5 cursor-grab active:cursor-grabbing"
                    >
                      <GripVertical className="h-4 w-4 shrink-0 text-[#9A96AE]" />
                      <span className="text-xs sm:text-[13px] font-medium text-[#333344] leading-snug">
                        {card.content.trim() || `Tulis kalimat untuk Kartu ${card.code}...`}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Feedback Banners (Simulasi — tidak disimpan ke DB) */}
          {checkResult === "correct" && (
            <div className="rounded-2xl bg-[#19B98C] px-4 py-3 text-white flex flex-wrap items-center justify-between gap-2 shadow-sm">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Benar! Susunan kartu sesuai dengan kunci jawaban.</span>
              </div>
              <button
                type="button"
                onClick={handleResetBoard}
                className="rounded-lg bg-white px-3 py-1 text-xs font-bold text-[#148F6B] hover:bg-[#F2FBF8] transition-colors"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {checkResult === "wrong" && (
            <div className="space-y-2.5">
              <div className="rounded-2xl bg-[#F45B5B] px-4 py-3 text-white flex flex-wrap items-center justify-between gap-2 shadow-sm">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
                  <XCircle className="h-4 w-4 shrink-0" />
                  <span>Belum tepat. Coba periksa lagi urutan kartunya!</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowHint((prev) => !prev)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#FFC928] px-3 py-1 text-xs font-bold text-[#333344] hover:bg-[#F5BC18] transition-colors"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    <span>{showHint ? "Tutup Petunjuk" : "Petunjuk"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetBoard}
                    className="rounded-lg bg-white/20 px-2.5 py-1 text-xs font-bold text-white hover:bg-white/30 transition-colors"
                  >
                    Kosongkan
                  </button>
                </div>
              </div>

              {showHint && (
                <div className="rounded-2xl bg-[#FFC928] px-4 py-3 text-[#333344] flex items-start gap-2.5 shadow-sm">
                  <Lightbulb className="h-4 w-4 shrink-0 mt-0.5 text-[#333344]" />
                  <p className="text-xs sm:text-sm font-semibold leading-relaxed">
                    {hint.trim() ||
                      "Isi kolom Petunjuk (wajib) di sebelah kiri untuk melihat tampilannya di sini."}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Bottom Action Button */}
          <div className="flex justify-center pt-1">
            <button
              type="button"
              disabled={!allFilled}
              onClick={handleCheckAnswer}
              className={`h-11 px-8 rounded-full font-fredoka text-sm sm:text-base font-bold inline-flex items-center gap-2 transition-all ${
                allFilled
                  ? "bg-[#19B98C] text-white shadow-md hover:bg-[#149B75] cursor-pointer"
                  : "bg-[#EAE8F2] text-[#9A96AE] cursor-not-allowed"
              }`}
            >
              <span>Cek Jawaban</span>
              <Check className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
