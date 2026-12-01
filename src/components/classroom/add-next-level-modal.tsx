"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Lock, Plus, X } from "lucide-react";
import {
  LEVEL_FORMULA_EXAMPLES,
  REQUIRED_SLOTS,
} from "@/lib/validations/level";

export interface LevelTemplateItem {
  level_number: number;
  title: string;
  description: string;
}

interface AddNextLevelModalProps {
  classroomId: string;
  classroomName: string;
  templates: LevelTemplateItem[];
  existingLevelNumbers: number[];
  triggerLabel?: string;
  triggerClassName?: string;
}

export function AddNextLevelModal({
  classroomId,
  classroomName,
  templates,
  existingLevelNumbers,
  triggerLabel,
  triggerClassName,
}: AddNextLevelModalProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submittingNumber, setSubmittingNumber] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const maxExisting =
    existingLevelNumbers.length === 0
      ? 0
      : Math.max(...existingLevelNumbers);
  const nextAllowedLevelNumber = maxExisting >= 5 ? null : maxExisting + 1;
  const allAdded = nextAllowedLevelNumber === null;

  const handleAddLevel = async (levelNumber: number) => {
    setError(null);
    setSubmittingNumber(levelNumber);
    try {
      const res = await fetch(`/api/teacher/classrooms/${classroomId}/levels`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level_number: levelNumber }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal menambahkan level.");
        return;
      }

      setOpen(false);
      router.refresh();
    } catch {
      setError("Terjadi kesalahan jaringan saat menambahkan level.");
    } finally {
      setSubmittingNumber(null);
    }
  };

  return (
    <>
      <button
        type="button"
        disabled={allAdded}
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        className={
          triggerClassName ||
          "h-9 px-4 rounded-xl bg-[#A51BB4] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#8c159a] transition-colors shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        }
      >
        <Plus className="w-3.5 h-3.5" />
        <span>
          {triggerLabel ||
            (allAdded ? "Semua Level (1–5) Aktif" : "Tambah Level Baru")}
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#333344]/55 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => submittingNumber === null && setOpen(false)}
        >
          <div
            className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 p-6 shadow-2xl my-auto max-h-[90vh] overflow-y-auto space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-sans text-xl font-bold text-[#333344]">
                  Tambah Level ke {classroomName}
                </h2>
                <p className="text-xs text-[#777788] mt-1">
                  Penambahan level dilakukan secara berurutan dari Level 1 hingga
                  Level 5 (masing-masing wajib {REQUIRED_SLOTS} slot kartu).
                </p>
              </div>
              <button
                type="button"
                disabled={submittingNumber !== null}
                onClick={() => setOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#777788] hover:bg-slate-100 shrink-0 cursor-pointer"
                aria-label="Tutup modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-[#F45B5B]/40 bg-[#FDE0E0]/60 px-3.5 py-2.5 text-xs font-medium text-[#C93636]">
                {error}
              </div>
            )}

            <div className="space-y-2.5">
              {templates.map((tpl) => {
                const alreadyExists = existingLevelNumbers.includes(
                  tpl.level_number
                );
                const isNextAllowed =
                  !alreadyExists && tpl.level_number === nextAllowedLevelNumber;
                const isLockedBySequence =
                  !alreadyExists &&
                  nextAllowedLevelNumber !== null &&
                  tpl.level_number > nextAllowedLevelNumber;
                const isSubmitting = submittingNumber === tpl.level_number;
                const formulaExample = LEVEL_FORMULA_EXAMPLES[tpl.level_number];

                return (
                  <div
                    key={tpl.level_number}
                    className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                      alreadyExists || isLockedBySequence
                        ? "bg-[#F7F5FC]/70 border-slate-200 opacity-65"
                        : "bg-white border-[#A51BB4]/50 ring-1 ring-[#A51BB4]/15"
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-sans font-bold text-sm sm:text-base text-[#333344]">
                          {tpl.title}
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#F7F5FC] text-[#777788] border border-slate-200">
                          {REQUIRED_SLOTS} Slot Kartu
                        </span>
                      </div>
                      <p className="text-xs text-[#777788] leading-relaxed">
                        {tpl.description}
                      </p>
                      {formulaExample && (
                        <p className="text-[11px] font-mono text-[#6827C7] font-semibold">
                          Contoh rumus: {formulaExample}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={!isNextAllowed || submittingNumber !== null}
                      onClick={() => handleAddLevel(tpl.level_number)}
                      className={`h-9 px-4 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors ${
                        isNextAllowed
                          ? "bg-[#A51BB4] text-white hover:bg-[#8c159a] cursor-pointer"
                          : "bg-slate-200/80 text-[#777788] cursor-not-allowed"
                      }`}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Menambahkan...</span>
                        </>
                      ) : alreadyExists ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#0E7A5C]" />
                          <span>Sudah Ada</span>
                        </>
                      ) : isLockedBySequence ? (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>Tambah Level {tpl.level_number - 1} Dulu</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Tambahkan</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
