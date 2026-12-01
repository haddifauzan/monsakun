"use client";

import { useDraggable, useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Check, GripVertical, RotateCcw, X } from "lucide-react";
import type { StudentGameplayCard } from "@/lib/student-gameplay";

interface SlotItemProps {
  index: number;
  card: StudentGameplayCard | null;
  submitting: boolean;
  isErrorState: boolean;
  isCorrectState: boolean;
  isTargetForTap: boolean;
  onTapSlot: (slotIndex: number) => void;
  onRemove: (slotIndex: number) => void;
}

function DraggableSlotCard({
  card,
  slotIndex,
  submitting,
  isCorrectState,
  onRemove,
}: {
  card: StudentGameplayCard;
  slotIndex: number;
  submitting: boolean;
  isCorrectState: boolean;
  onRemove: (slotIndex: number) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: `slot-card-${card.id}`,
      data: { cardId: card.id, fromSlotIdx: slotIndex },
      disabled: submitting || isCorrectState,
    });

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex-1 flex items-center justify-between gap-2 min-w-0 ${
        isDragging ? "opacity-40" : ""
      }`}
    >
      <div
        {...listeners}
        {...attributes}
        className={`flex-1 flex items-center gap-2 min-w-0 touch-none ${
          isCorrectState
            ? "cursor-default"
            : "cursor-grab active:cursor-grabbing"
        }`}
      >
        {!isCorrectState && (
          <GripVertical
            className="w-4 h-4 text-[#666677] shrink-0"
            aria-hidden="true"
          />
        )}
        <span className="text-lg sm:text-[19px] font-medium text-[#333344] leading-snug break-words">
          {card.content}
        </span>
      </div>

      {!isCorrectState && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(slotIndex);
          }}
          disabled={submitting}
          aria-label={`Hapus kartu dari slot ${slotIndex + 1}`}
          className="w-10 h-10 rounded-full bg-[#F7F5FC] hover:bg-[#FDE0E0] text-[#666677] hover:text-[#C62F2F] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

function DroppableSlot({
  index,
  card,
  submitting,
  isErrorState,
  isCorrectState,
  isTargetForTap,
  onTapSlot,
  onRemove,
}: SlotItemProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: `slot-${index}`,
    data: { slotIndex: index },
    disabled: submitting || isCorrectState,
  });

  let slotStyle = "bg-[#E9DEFA]/70 border-2 border-dashed border-[#6827C7]";
  if (isCorrectState) {
    slotStyle = "bg-[#D5F4EA] border-2 border-[#19B98C]";
  } else if (isErrorState) {
    slotStyle = "bg-[#FDE0E0]/45 border-2 border-[#F45B5B]";
  } else if (isOver) {
    slotStyle =
      "bg-[#FFF3CC] border-2 border-solid border-[#FFC928] scale-[1.01]";
  } else if (card) {
    slotStyle = "bg-white border-2 border-[#6827C7] shadow-sm";
  } else if (isTargetForTap) {
    slotStyle =
      "bg-[#FFF3CC]/70 border-2 border-dashed border-[#D9A400] cursor-pointer";
  }

  return (
    <div
      ref={setNodeRef}
      onClick={() => {
        if (isTargetForTap && !submitting && !isCorrectState) {
          onTapSlot(index);
        }
      }}
      className={`min-h-[72px] rounded-[20px] p-3 flex items-center gap-3 transition-all ${slotStyle}`}
    >
      {/* Numbered badge */}
      <span
        className={`w-9 h-9 rounded-full font-bold text-lg flex items-center justify-center shrink-0 tabular-nums ${
          isCorrectState
            ? "bg-[#19B98C] text-[#333344]"
            : "bg-[#6827C7] text-white"
        }`}
      >
        {isCorrectState ? (
          <Check className="w-5 h-5 stroke-[2.8]" />
        ) : (
          index + 1
        )}
      </span>

      {card ? (
        <DraggableSlotCard
          card={card}
          slotIndex={index}
          submitting={submitting}
          isCorrectState={isCorrectState}
          onRemove={onRemove}
        />
      ) : (
        <div className="flex-1 text-base text-[#666677] font-medium">
          {isOver
            ? "Lepaskan kartu di sini"
            : isTargetForTap
              ? "Ketuk di sini untuk menaruh kartu"
              : "Taruh kartu di sini"}
        </div>
      )}
    </div>
  );
}

interface AnswerSlotZoneProps {
  slots: (string | null)[];
  cardMap: Map<string, StudentGameplayCard>;
  submitting: boolean;
  shaking: boolean;
  isErrorState: boolean;
  isCorrectState: boolean;
  hasSelectedCard: boolean;
  onTapSlot: (slotIndex: number) => void;
  onRemoveFromSlot: (slotIndex: number) => void;
  onClearAll: () => void;
}

export function AnswerSlotZone({
  slots,
  cardMap,
  submitting,
  shaking,
  isErrorState,
  isCorrectState,
  hasSelectedCard,
  onTapSlot,
  onRemoveFromSlot,
  onClearAll,
}: AnswerSlotZoneProps) {
  const hasPlacedCards = slots.some(Boolean);

  return (
    <div className="lg:col-span-6">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-semibold text-[#6827C7] tracking-wide">
          JAWABANMU
        </h2>
        {hasPlacedCards && !isCorrectState && (
          <button
            type="button"
            onClick={onClearAll}
            disabled={submitting}
            className="text-sm font-medium text-[#1F61B8] hover:underline inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Ulangi susunan</span>
          </button>
        )}
      </div>

      <div className={`space-y-3 ${shaking ? "animate-wiggle" : ""}`}>
        {slots.map((cardId, idx) => (
          <DroppableSlot
            key={idx}
            index={idx}
            card={cardId ? (cardMap.get(cardId) ?? null) : null}
            submitting={submitting}
            isErrorState={isErrorState}
            isCorrectState={isCorrectState}
            isTargetForTap={hasSelectedCard}
            onTapSlot={onTapSlot}
            onRemove={onRemoveFromSlot}
          />
        ))}
      </div>
    </div>
  );
}
