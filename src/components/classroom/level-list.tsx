"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Layers } from "lucide-react";
import {
  AddNextLevelModal,
  type LevelTemplateItem,
} from "@/components/classroom/add-next-level-modal";
import { PublishLevelButton } from "@/components/classroom/publish-level-button";
import {
  MAX_QUESTIONS_PER_LEVEL,
  MIN_QUESTIONS_PER_LEVEL,
  REQUIRED_SLOTS,
} from "@/lib/validations/level";

export interface ClassroomLevelItem {
  id: string;
  levelNumber: number;
  title: string;
  description: string;
  position: number;
  status: "draft" | "published" | "archived";
  questionCount: number;
  attemptCount: number;
}

interface LevelListProps {
  classroomId: string;
  classroomName: string;
  levels: ClassroomLevelItem[];
  templates: LevelTemplateItem[];
}

export function LevelList({
  classroomId,
  classroomName,
  levels,
  templates,
}: LevelListProps) {
  const [actionError, setActionError] = useState<string | null>(null);

  const sortedLevels = [...levels].sort((a, b) => a.position - b.position);
  const existingLevelNumbers = sortedLevels.map((l) => l.levelNumber);
  const maxPosition = sortedLevels.reduce(
    (max, item) => (item.position > max ? item.position : max),
    0
  );

  return (
    <div className="space-y-4">
      {/* Info Banner & Add Level CTA */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#F3D9F6]/45 border border-[#A51BB4]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="font-sans font-bold text-sm sm:text-base text-[#7A1286]">
            Kelola Level Penalaran Matematika (Level 1 – Level 5)
          </p>
          <p className="text-xs text-[#777788] leading-relaxed">
            Tambahkan level secara berurutan ke kelas ini. Setiap soal wajib{" "}
            <strong className="text-[#333344]">{REQUIRED_SLOTS} slot kartu</strong>{" "}
            (5–7 opsi kartu) dengan kapasitas{" "}
            <strong className="text-[#333344]">
              minimal {MIN_QUESTIONS_PER_LEVEL} dan maksimal{" "}
              {MAX_QUESTIONS_PER_LEVEL} soal
            </strong>{" "}
            agar level dapat dipublikasikan.
          </p>
        </div>

        <AddNextLevelModal
          classroomId={classroomId}
          classroomName={classroomName}
          templates={templates}
          existingLevelNumbers={existingLevelNumbers}
        />
      </div>

      {actionError && (
        <div className="rounded-xl border border-[#F45B5B]/40 bg-[#FDE0E0]/60 px-4 py-3 text-xs font-medium text-[#C93636] flex items-center justify-between gap-2">
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="underline font-semibold shrink-0 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Empty State or Level Cards */}
      {sortedLevels.length === 0 ? (
        <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-10 text-center space-y-3">
          <Layers className="w-10 h-10 text-[#777788] mx-auto opacity-60" />
          <h3 className="font-sans text-lg font-bold text-[#333344]">
            Belum ada level di {classroomName}
          </h3>
          <p className="text-xs text-[#777788] max-w-md mx-auto leading-relaxed">
            Tambahkan level terlebih dahulu secara berurutan mulai dari Level 1
            sampai Level 5 sesuai tipe penalaran matematika MONSAKUN.
          </p>
          <div className="pt-1">
            <AddNextLevelModal
              classroomId={classroomId}
              classroomName={classroomName}
              templates={templates}
              existingLevelNumbers={existingLevelNumbers}
              triggerLabel="Tambah Level Pertama"
              triggerClassName="h-10 px-5 rounded-xl bg-[#A51BB4] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#8c159a] transition-colors cursor-pointer"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedLevels.map((lvl) => {
            const qCount = lvl.questionCount;
            const isFull = qCount >= MAX_QUESTIONS_PER_LEVEL;
            const meetsMin = qCount >= MIN_QUESTIONS_PER_LEVEL;
            const isLastLevel = lvl.position === maxPosition;
            const progressPercent = Math.min(
              100,
              (qCount / MAX_QUESTIONS_PER_LEVEL) * 100
            );

            return (
              <div
                key={lvl.id}
                className={`bg-white rounded-2xl border p-4 sm:p-5 shadow-xs space-y-3 transition-colors ${
                  lvl.status === "archived"
                    ? "border-slate-200 bg-slate-50/60 opacity-85"
                    : "border-slate-200/80"
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  {/* Left: Level Info */}
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#E9DEFA] text-[#6827C7] font-sans font-bold text-lg flex items-center justify-center shrink-0 mt-0.5">
                      {lvl.levelNumber}
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link
                          href={`/teacher/classrooms/${classroomId}/levels/${lvl.id}`}
                          className="font-sans font-bold text-base sm:text-lg text-[#333344] hover:text-[#A51BB4] transition-colors"
                        >
                          {lvl.title}
                        </Link>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#F7F5FC] text-[#777788] border border-slate-200">
                          {REQUIRED_SLOTS} Slot Kartu
                        </span>
                        {lvl.status === "archived" && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-200/80 text-[#777788]">
                            Diarsipkan
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-[#777788] mt-1 leading-relaxed">
                        {lvl.description}
                      </p>

                      {!meetsMin && lvl.status !== "archived" && (
                        <p className="text-[11px] font-semibold text-[#9A7000] mt-2 inline-flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Tambah minimal {MIN_QUESTIONS_PER_LEVEL - qCount}{" "}
                            soal lagi (min. {MIN_QUESTIONS_PER_LEVEL} soal) agar
                            level siap dipublikasikan.
                          </span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right: Quota + Actions */}
                  <div className="flex flex-wrap items-center gap-3 self-end lg:self-center shrink-0">
                    {/* Quota Progress */}
                    <div className="text-right">
                      <div className="flex items-center gap-1.5 justify-end">
                        <span className="text-xs text-[#777788]">Soal:</span>
                        <span
                          className={`text-xs font-mono font-bold ${
                            isFull
                              ? "text-[#C93636]"
                              : !meetsMin
                                ? "text-[#9A7000]"
                                : "text-[#333344]"
                          }`}
                        >
                          {qCount}/{MAX_QUESTIONS_PER_LEVEL}
                        </span>
                      </div>
                      <div className="w-24 h-1.5 rounded-full bg-slate-200 overflow-hidden mt-1">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isFull
                              ? "bg-[#F45B5B]"
                              : !meetsMin
                                ? "bg-[#FFC928]"
                                : "bg-[#19B98C]"
                          }`}
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    </div>

                    {/* Detail & Soal Button */}
                    <Link
                      href={`/teacher/classrooms/${classroomId}/levels/${lvl.id}`}
                      className="h-9 px-3.5 rounded-lg bg-[#A51BB4] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#8c159a] transition-colors"
                    >
                      <span>Detail & Soal</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    {/* Publish / Archive / Safe Delete */}
                    <PublishLevelButton
                      levelId={lvl.id}
                      levelTitle={lvl.title}
                      classroomId={classroomId}
                      status={lvl.status}
                      questionCount={qCount}
                      isLastLevel={isLastLevel}
                      attemptCount={lvl.attemptCount}
                      showArchiveAndDelete
                      onError={setActionError}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
