"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  AlertCircle,
  BookOpen,
  Check,
  GripVertical,
  Loader2,
  Star,
} from "lucide-react";
import type {
  StudentGameplayCard,
  StudentPlayQuestionData,
} from "@/lib/student-gameplay";
import { MultiplySticker, PlusSticker } from "@/components/common/kawaii-stickers";
import { playSound } from "@/lib/student-sound";
import { AnswerSlotZone } from "@/components/gameplay/answer-slot-zone";
import { SentenceCardTray } from "@/components/gameplay/sentence-card-tray";
import { HintPopupModal } from "@/components/gameplay/hint-popup-modal";
import { LevelGuideModal } from "@/components/gameplay/level-guide-modal";
import {
  FeedbackOverlay,
  IncorrectFeedbackBanner,
} from "@/components/gameplay/feedback-overlay";

interface GameplayBoardProps {
  question: StudentPlayQuestionData;
}

interface CorrectFeedbackState {
  type: "correct";
  attemptId: string;
  scoreAwarded: number;
  isReplay: boolean;
  levelCompleted: boolean;
  nextLevelUnlocked: boolean;
  nextLevelQuestionId: string | null;
}

type FeedbackState = CorrectFeedbackState | { type: "incorrect" } | null;

export function GameplayBoard({ question }: GameplayBoardProps) {
  const router = useRouter();
  const dndContextId = useId();
  const slotCount = Math.max(1, question.requiredSlots || 3);

  const [slots, setSlots] = useState<(string | null)[]>(() =>
    Array(slotCount).fill(null)
  );
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [activeDragCardId, setActiveDragCardId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [networkError, setNetworkError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [shaking, setShaking] = useState(false);

  const [hintAvailable, setHintAvailable] = useState(question.hintUnlocked);
  const [hintModalOpen, setHintModalOpen] = useState(false);
  const [hintLoading, setHintLoading] = useState(false);
  const [hintText, setHintText] = useState("");
  const [hintError, setHintError] = useState<string | null>(null);

  const [liveTotalScore, setLiveTotalScore] = useState(question.totalScore);
  const [liveCompleted, setLiveCompleted] = useState(question.isCompleted);
  const [guideOpen, setGuideOpen] = useState(false);

  const shakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const guideStorageKey = `monsakun_level_guide_seen_${question.levelId}`;

  useEffect(() => {
    try {
      const seen = window.localStorage.getItem(guideStorageKey);
      if (!seen) {
        const timer = setTimeout(() => setGuideOpen(true), 120);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, [guideStorageKey]);

  const handleCloseGuide = () => {
    setGuideOpen(false);
    try {
      window.localStorage.setItem(guideStorageKey, "1");
    } catch {
      // Ignore storage access restrictions
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 140, tolerance: 6 },
    }),
    useSensor(KeyboardSensor)
  );

  const cardMap = useMemo(
    () => new Map(question.cards.map((c) => [c.id, c])),
    [question.cards]
  );

  const placedIds = useMemo(
    () => new Set(slots.filter((id): id is string => Boolean(id))),
    [slots]
  );

  const allFilled = slots.length === slotCount && slots.every(Boolean);
  const isCorrectState = feedback?.type === "correct";
  const activeDragCard = activeDragCardId
    ? (cardMap.get(activeDragCardId) ?? null)
    : null;

  const placeCardInSlot = (
    cardId: string,
    targetIdx: number,
    fromSlotIdx: number | null = null
  ) => {
    if (submitting || isCorrectState) return;
    setFeedback(null);
    setNetworkError(null);

    setSlots((prev) => {
      const next = [...prev];
      const existingAtTarget = next[targetIdx];

      if (fromSlotIdx !== null && fromSlotIdx !== targetIdx) {
        next[targetIdx] = cardId;
        next[fromSlotIdx] = existingAtTarget;
      } else {
        const oldIdx = next.indexOf(cardId);
        if (oldIdx !== -1) next[oldIdx] = null;
        next[targetIdx] = cardId;
      }
      return next;
    });

    setSelectedCardId(null);
    playSound("card-place");
    const card = cardMap.get(cardId);
    if (card) {
      setAnnouncement(
        `Kartu "${card.content}" ditempatkan di kotak ${targetIdx + 1}.`
      );
    }
  };

  const handleTapTrayCard = (card: StudentGameplayCard) => {
    if (submitting || isCorrectState) return;
    if (selectedCardId === card.id) {
      setSelectedCardId(null);
      return;
    }

    const emptyIdx = slots.findIndex((s) => s === null);
    if (emptyIdx !== -1) {
      placeCardInSlot(card.id, emptyIdx, null);
    } else {
      setSelectedCardId(card.id);
      setAnnouncement(
        `Kartu "${card.content}" dipilih. Ketuk kotak jawaban yang ingin diganti.`
      );
    }
  };

  const handleTapSlot = (slotIdx: number) => {
    if (!selectedCardId || submitting || isCorrectState) return;
    placeCardInSlot(selectedCardId, slotIdx, null);
  };

  const handleRemoveFromSlot = (slotIdx: number) => {
    if (submitting || isCorrectState) return;
    const cardId = slots[slotIdx];
    const card = cardId ? cardMap.get(cardId) : null;
    setSlots((prev) => {
      const next = [...prev];
      next[slotIdx] = null;
      return next;
    });
    setSelectedCardId(null);
    setFeedback(null);
    setNetworkError(null);
    playSound("card-remove");
    if (card) {
      setAnnouncement(`Kartu "${card.content}" dikembalikan ke baki kartu.`);
    }
  };

  const handleClearAll = () => {
    if (submitting || isCorrectState) return;
    setSlots(Array(slotCount).fill(null));
    setSelectedCardId(null);
    setFeedback(null);
    setNetworkError(null);
    playSound("card-remove");
    setAnnouncement("Semua kotak jawaban dikosongkan.");
  };

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as
      | { cardId: string; fromSlotIdx: number | null }
      | undefined;
    if (data?.cardId) {
      setActiveDragCardId(data.cardId);
      setSelectedCardId(null);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragCardId(null);
    const { active, over } = event;
    if (!over) return;

    const activeData = active.data.current as
      | { cardId: string; fromSlotIdx: number | null }
      | undefined;
    if (!activeData?.cardId) return;

    const overId = String(over.id);
    if (overId.startsWith("slot-")) {
      const targetIdx = Number(overId.replace("slot-", ""));
      if (!Number.isNaN(targetIdx) && targetIdx >= 0 && targetIdx < slotCount) {
        placeCardInSlot(activeData.cardId, targetIdx, activeData.fromSlotIdx);
      }
    } else if (overId === "card-tray" && activeData.fromSlotIdx !== null) {
      handleRemoveFromSlot(activeData.fromSlotIdx);
    }
  };

  const handleSubmit = async () => {
    if (!allFilled || submitting || isCorrectState) return;
    setSubmitting(true);
    setFeedback(null);
    setNetworkError(null);

    try {
      const res = await fetch(
        `/api/student/play/${question.levelQuestionId}/attempts`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            level_question_id: question.levelQuestionId,
            submitted_card_ids: slots,
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        setNetworkError(
          data.error || "Gagal memeriksa jawaban. Coba tekan Cek Jawaban lagi!"
        );
        return;
      }

      if (typeof data.totalScore === "number") {
        setLiveTotalScore(data.totalScore);
      }

      if (data.isCorrect) {
        setLiveCompleted(true);
        playSound(
          data.levelCompleted || data.nextLevelUnlocked ? "level-up" : "correct"
        );
        setFeedback({
          type: "correct",
          attemptId: data.attemptId,
          scoreAwarded: data.scoreAwarded ?? 0,
          isReplay: Boolean(data.isReplay),
          levelCompleted: Boolean(data.levelCompleted),
          nextLevelUnlocked: Boolean(data.nextLevelUnlocked),
          nextLevelQuestionId: data.nextLevelQuestionId ?? null,
        });
        setAnnouncement("Benar! Hebat! Soal ceritamu sudah tepat.");
        router.refresh();
      } else {
        playSound("wrong");
        if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
        setShaking(true);
        shakeTimerRef.current = setTimeout(() => setShaking(false), 320);

        setHintAvailable(Boolean(data.hintAvailable));
        setFeedback({ type: "incorrect" });
        setAnnouncement(
          "Belum tepat. Coba lagi ya! Kartu tetap berada di kotak agar bisa diperbaiki."
        );
      }
    } catch {
      setNetworkError(
        "Oops, koneksi terputus. Yuk, coba tekan Cek Jawaban lagi!"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenHint = async () => {
    playSound("hint");
    setHintModalOpen(true);
    if (hintText) return;

    setHintLoading(true);
    setHintError(null);
    try {
      const res = await fetch(
        `/api/student/play/${question.levelQuestionId}/hint`,
        { method: "POST" }
      );
      const data = await res.json();
      if (!res.ok) {
        setHintError(
          data.error || "Petunjuk belum tersedia untuk soal ini."
        );
        return;
      }
      setHintText(data.hint || "Perhatikan kata kunci pada setiap kalimat.");
    } catch {
      setHintError("Gagal memuat petunjuk. Periksa koneksi internetmu ya.");
    } finally {
      setHintLoading(false);
    }
  };

  return (
    <div className="relative pb-10">
      {/* Screen-reader live region */}
      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>

      {/* Slim contextual status strip above board (StudentPlay.jsx) */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 text-white">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="px-3.5 py-1 rounded-full bg-brand-violet font-bold text-base">
            Level {question.levelNumber} • Soal {question.questionPosition}/
            {question.totalInLevel}
          </span>
          <button
            type="button"
            onClick={() => {
              playSound("select");
              setGuideOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-brand-yellow" />
            <span>Panduan Level</span>
          </button>
          {liveCompleted && (
            <span className="px-3 py-1 rounded-full bg-brand-green text-brand-text font-bold text-sm">
              ✓ Pernah Selesai
            </span>
          )}
        </div>

        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-brand-text font-bold text-lg tabular-nums shadow-sm">
          <Star className="w-5 h-5 text-brand-yellow fill-brand-yellow" />
          <span>{liveTotalScore}</span>
        </div>
      </div>

      {/* Max 2 small stickers OUTSIDE the play board (design.md D.6) */}
      <div className="relative">
        <div
          className="hidden xl:block absolute -left-16 top-6 pointer-events-none"
          aria-hidden="true"
        >
          <PlusSticker className="w-[54px] h-[54px]" />
        </div>
        <div
          className="hidden xl:block absolute -right-16 bottom-6 pointer-events-none"
          aria-hidden="true"
        >
          <MultiplySticker className="w-[50px] h-[50px]" />
        </div>

        {/* Main White Play Board */}
        <DndContext
          id={dndContextId}
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveDragCardId(null)}
        >
          <div className="bg-white rounded-[28px] border-2 border-brand-border shadow-[0_6px_0_rgba(51,51,68,0.12)] p-5 sm:p-8 font-sans text-brand-text">
            {/* Instruction & Target Formula */}
            <div className="text-center mb-6 sm:mb-7">
              <p className="text-lg sm:text-[21px] font-medium text-brand-text leading-snug mb-3.5">
                {question.instruction}
              </p>
              <div className="inline-flex items-center justify-center px-7 sm:px-9 py-3 rounded-[20px] bg-[#6827C7] text-white shadow-[0_4px_0_#4E1A99]">
                <span className="text-3xl sm:text-[42px] font-bold tabular-nums tracking-wide leading-none">
                  {question.operationExpression}
                </span>
              </div>
            </div>

            {/* Two-Pane Board: Left JAWABANMU, Right KARTU CERITA */}
            <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-6">
              <AnswerSlotZone
                slots={slots}
                cardMap={cardMap}
                submitting={submitting}
                shaking={shaking}
                isErrorState={feedback?.type === "incorrect"}
                isCorrectState={isCorrectState}
                hasSelectedCard={Boolean(selectedCardId)}
                onTapSlot={handleTapSlot}
                onRemoveFromSlot={handleRemoveFromSlot}
                onClearAll={handleClearAll}
              />

              <SentenceCardTray
                cards={question.cards}
                placedIds={placedIds}
                selectedCardId={selectedCardId}
                disabled={submitting || isCorrectState}
                onTapCard={handleTapTrayCard}
              />
            </div>

            {/* Network / server error alert */}
            {networkError && (
              <div
                role="alert"
                className="mt-6 p-4 rounded-2xl bg-tint-coral border-2 border-brand-coral text-brand-coral-ink font-semibold flex items-center gap-3 animate-pop-in"
              >
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{networkError}</span>
              </div>
            )}

            {/* Gentle Incorrect Banner with Hint Button */}
            {feedback?.type === "incorrect" && (
              <IncorrectFeedbackBanner
                hintAvailable={hintAvailable}
                onOpenHint={handleOpenHint}
                onDismiss={() => setFeedback(null)}
              />
            )}

            {/* Action Row: Submit CTA */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!allFilled || submitting || isCorrectState}
                aria-busy={submitting}
                className={`h-14 px-10 rounded-full font-semibold text-xl inline-flex items-center justify-center gap-2.5 transition-all duration-150 min-w-[220px] ${
                  allFilled && !submitting && !isCorrectState
                    ? "bg-[#FFC928] text-[#333344] shadow-[0_4px_0_#D9A400] hover:brightness-[1.03] active:translate-y-[3px] active:shadow-[0_1px_0_#D9A400] cursor-pointer"
                    : "bg-[#F0EDF6] text-[#A09CAE] cursor-not-allowed shadow-none"
                }`}
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Memeriksa...</span>
                  </>
                ) : (
                  <>
                    <span>Cek Jawaban</span>
                    <Check className="w-5 h-5 stroke-[2.8]" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Drag Overlay */}
          <DragOverlay>
            {activeDragCard ? (
              <div className="min-h-[64px] max-w-md rounded-[20px] px-4 py-3.5 border-2 border-[#6827C7] bg-[#FFF3CC] shadow-xl flex items-center gap-3 cursor-grabbing">
                <GripVertical
                  className="w-5 h-5 text-[#6827C7] shrink-0"
                  aria-hidden="true"
                />
                <span className="text-lg font-medium text-[#333344] leading-snug">
                  {activeDragCard.content}
                </span>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Level Guide Popup Modal */}
      <LevelGuideModal
        open={guideOpen}
        levelNumber={question.levelNumber}
        totalInLevel={question.totalInLevel}
        onClose={handleCloseGuide}
      />

      {/* Hint Popup Modal */}
      <HintPopupModal
        open={hintModalOpen}
        loading={hintLoading}
        hintText={hintText}
        errorText={hintError}
        onClose={() => setHintModalOpen(false)}
      />

      {/* Correct Answer Feedback Overlay Modal */}
      {feedback?.type === "correct" && (
        <FeedbackOverlay
          open
          attemptId={feedback.attemptId}
          scoreAwarded={feedback.scoreAwarded}
          isReplay={feedback.isReplay}
          levelCompleted={feedback.levelCompleted}
          nextLevelUnlocked={feedback.nextLevelUnlocked}
          nextLevelQuestionId={feedback.nextLevelQuestionId}
        />
      )}
    </div>
  );
}
