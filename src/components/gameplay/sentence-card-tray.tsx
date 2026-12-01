"use client";

import { useDraggable, useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import type { StudentGameplayCard } from "@/lib/student-gameplay";

interface DraggableTrayCardProps {
  card: StudentGameplayCard;
  isSelected: boolean;
  disabled: boolean;
  onTap: (card: StudentGameplayCard) => void;
}

function DraggableTrayCard({
  card,
  isSelected,
  disabled,
  onTap,
}: DraggableTrayCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: `pool-card-${card.id}`,
      data: { cardId: card.id, fromSlotIdx: null },
      disabled,
    });

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-pressed={isSelected}
      onClick={() => {
        if (!disabled) onTap(card);
      }}
      onKeyDown={(e) => {
        if (!disabled && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onTap(card);
        }
      }}
      className={`min-h-[64px] rounded-[20px] px-4 py-3.5 border-2 flex items-center gap-3 cursor-grab active:cursor-grabbing select-none touch-none transition-all duration-150 focus:outline-none focus-visible:ring-[3px] focus-visible:ring-[#6827C7] ${
        isDragging ? "opacity-40" : ""
      } ${
        isSelected
          ? "bg-[#FFF3CC] border-[#FFC928] -translate-y-0.5 shadow-md"
          : "bg-white border-[#E6E1F2] hover:border-[#6827C7] hover:-translate-y-0.5 shadow-sm"
      }`}
    >
      <GripVertical
        className="w-5 h-5 text-[#666677] shrink-0"
        aria-hidden="true"
      />
      <span className="text-lg sm:text-[19px] font-medium text-[#333344] leading-snug break-words">
        {card.content}
      </span>
    </div>
  );
}

interface SentenceCardTrayProps {
  cards: StudentGameplayCard[];
  placedIds: Set<string>;
  selectedCardId: string | null;
  disabled: boolean;
  onTapCard: (card: StudentGameplayCard) => void;
}

export function SentenceCardTray({
  cards,
  placedIds,
  selectedCardId,
  disabled,
  onTapCard,
}: SentenceCardTrayProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: "card-tray",
    disabled,
  });

  return (
    <div
      ref={setNodeRef}
      className={`lg:col-span-6 rounded-2xl transition-colors ${
        isOver ? "bg-[#F7F5FC] ring-2 ring-[#6827C7]/40 p-2 -m-2" : ""
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-semibold text-[#666677] tracking-wide">
          KARTU CERITA
        </h2>
        <span className="text-sm text-[#666677]">Tarik atau ketuk kartu</span>
      </div>

      <div className="space-y-3">
        {cards.map((card) => {
          const isPlaced = placedIds.has(card.id);

          if (isPlaced) {
            return (
              <div
                key={card.id}
                aria-hidden="true"
                className="min-h-[64px] rounded-[20px] border-2 border-dashed border-[#E6E1F2] bg-[#E9DEFA]/35 flex items-center justify-center text-sm text-[#666677]"
              >
                Kartu sedang dipakai
              </div>
            );
          }

          return (
            <DraggableTrayCard
              key={card.id}
              card={card}
              isSelected={selectedCardId === card.id}
              disabled={disabled}
              onTap={onTapCard}
            />
          );
        })}
      </div>
    </div>
  );
}
