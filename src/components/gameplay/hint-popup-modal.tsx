"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Lightbulb, Loader2, X } from "lucide-react";
import { playSound } from "@/lib/student-sound";

interface HintPopupModalProps {
  open: boolean;
  loading: boolean;
  hintText: string;
  errorText: string | null;
  onClose: () => void;
}

export function HintPopupModal({
  open,
  loading,
  hintText,
  errorText,
  onClose,
}: HintPopupModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(51,51,68,0.55)]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hint-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          playSound("back");
          onClose();
        }
      }}
    >
      <div className="w-full max-w-[520px] bg-white rounded-[28px] overflow-hidden shadow-[0_6px_0_rgba(51,51,68,0.12)] border-2 border-brand-border animate-pop-in">
        <div className="bg-tint-yellow px-6 py-4 flex items-center justify-between border-b-2 border-brand-yellow">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-full bg-brand-yellow text-brand-text flex items-center justify-center">
              <Lightbulb className="w-5 h-5" />
            </span>
            <h3
              id="hint-modal-title"
              className="text-2xl font-bold text-brand-text"
            >
              Petunjuk
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              playSound("back");
              onClose();
            }}
            aria-label="Tutup petunjuk"
            className="w-11 h-11 rounded-full bg-white text-brand-text flex items-center justify-center hover:bg-brand-bg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="flex items-center gap-3 py-4 text-brand-muted-strong text-lg">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Memuat petunjuk...</span>
            </div>
          ) : errorText ? (
            <p className="text-lg text-brand-coral-ink leading-relaxed mb-6">
              {errorText}
            </p>
          ) : (
            <p className="text-lg sm:text-xl text-brand-text leading-relaxed mb-6">
              {hintText}
            </p>
          )}

          <button
            type="button"
            onClick={() => {
              playSound("back");
              onClose();
            }}
            className="w-full h-14 rounded-full bg-brand-yellow text-brand-text font-bold text-xl shadow-[0_4px_0_rgba(51,51,68,0.20)] student-btn cursor-pointer"
          >
            Mengerti
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
