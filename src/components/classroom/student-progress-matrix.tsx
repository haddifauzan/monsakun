"use client";

import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Check,
  Eye,
  RotateCcw,
  Search,
  Users,
  X,
} from "lucide-react";
import type {
  TeacherPublishedLevelSummary,
  TeacherStudentProgressRow,
} from "@/lib/progress-leaderboard";

interface StudentProgressMatrixProps {
  classroomCode: string;
  levels: TeacherPublishedLevelSummary[];
  students: TeacherStudentProgressRow[];
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function StudentProgressMatrix({
  classroomCode,
  levels,
  students,
}: StudentProgressMatrixProps) {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "score">("score");
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(
    null
  );

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? students.filter((s) => s.studentName.toLowerCase().includes(q))
      : [...students];

    if (sortBy === "score") {
      list.sort(
        (a, b) =>
          b.totalScore - a.totalScore ||
          b.completedQuestions - a.completedQuestions ||
          a.studentName.localeCompare(b.studentName)
      );
    } else {
      list.sort((a, b) => a.studentName.localeCompare(b.studentName));
    }

    return list;
  }, [students, search, sortBy]);

  const selectedStudent = useMemo(
    () => students.find((s) => s.studentId === selectedStudentId) ?? null,
    [students, selectedStudentId]
  );

  if (students.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-10 text-center space-y-2">
        <Users className="w-10 h-10 text-[#777788] mx-auto opacity-60" />
        <h2 className="font-sans text-lg font-bold text-[#333344]">
          Belum ada siswa di kelas ini
        </h2>
        <p className="text-sm text-[#777788] max-w-md mx-auto">
          Bagikan kode kelas{" "}
          <span className="font-mono font-bold text-[#6827C7]">
            {classroomCode}
          </span>{" "}
          kepada siswa agar mereka mulai bergabung dan mengerjakan soal.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 font-inter">
      {/* Toolbar: Search & Sort */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative max-w-xs w-full">
          <Search className="w-4 h-4 text-[#777788] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama siswa..."
            className="w-full h-10 pl-9 pr-3 rounded-[10px] border border-brand-border bg-white text-sm text-[#333344] focus:outline-none focus:ring-2 focus:ring-[#A51BB4]/30"
          />
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-[#777788] font-medium">Urutkan:</span>
          <button
            type="button"
            onClick={() => setSortBy("score")}
            className={`px-3 h-8 rounded-lg font-semibold transition-colors cursor-pointer ${
              sortBy === "score"
                ? "bg-[#F3D9F6] text-[#8A1597]"
                : "bg-white border border-brand-border text-[#777788] hover:text-[#333344]"
            }`}
          >
            Poin Tertinggi
          </button>
          <button
            type="button"
            onClick={() => setSortBy("name")}
            className={`px-3 h-8 rounded-lg font-semibold transition-colors cursor-pointer ${
              sortBy === "name"
                ? "bg-[#F3D9F6] text-[#8A1597]"
                : "bg-white border border-brand-border text-[#777788] hover:text-[#333344]"
            }`}
          >
            Nama A–Z
          </button>
        </div>
      </div>

      {levels.length === 0 && (
        <div className="rounded-xl border border-[#FFC928]/60 bg-[#FFF3CC]/70 px-4 py-3 text-xs font-medium text-[#8A6100]">
          Belum ada level berstatus <strong>Published</strong> di kelas ini.
          Publikasikan level terlebih dahulu agar progres per level muncul di
          matriks.
        </div>
      )}

      {/* Progress Matrix Table */}
      <div className="bg-white rounded-xl border border-brand-border overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-brand-border bg-brand-bg/70 text-xs font-semibold uppercase text-brand-muted-strong">
                <th className="py-3 px-4">Siswa</th>
                {levels.map((lvl) => (
                  <th key={lvl.id} className="py-3 px-4 whitespace-nowrap">
                    Level {lvl.levelNumber}
                  </th>
                ))}
                <th className="py-3 px-4 text-right whitespace-nowrap">
                  Soal Selesai
                </th>
                <th className="py-3 px-4 text-right whitespace-nowrap">
                  Total Poin
                </th>
                <th className="py-3 px-4 text-right whitespace-nowrap">
                  Detail
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan={levels.length + 4}
                    className="py-8 px-4 text-center text-sm text-brand-muted-strong"
                  >
                    Tidak ada siswa yang cocok dengan pencarian &ldquo;{search}
                    &rdquo;.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((stu) => (
                  <tr
                    key={stu.studentId}
                    className="hover:bg-tint-violet/30 transition-colors"
                  >
                    <td className="py-3 px-4 font-semibold text-brand-text whitespace-nowrap">
                      {stu.studentName}
                    </td>

                    {stu.levels.map((cell) => {
                      const pct = Math.round(
                        (cell.done / Math.max(1, cell.total)) * 100
                      );
                      return (
                        <td
                          key={cell.levelId}
                          className="py-3 px-4 whitespace-nowrap"
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-2 rounded-full bg-brand-disabled overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  cell.status === "completed"
                                    ? "bg-brand-green"
                                    : "bg-brand-blue"
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-xs font-semibold tabular-nums text-brand-text">
                              {cell.done}/{cell.total}
                            </span>
                          </div>
                        </td>
                      );
                    })}

                    <td className="py-3 px-4 text-right tabular-nums text-brand-muted-strong">
                      {stu.completedQuestions}
                    </td>
                    <td className="py-3 px-4 text-right font-bold tabular-nums text-brand-primary-ink">
                      {stu.totalScore}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedStudentId(stu.studentId)}
                        className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg border border-brand-border bg-white text-xs font-semibold text-brand-primary-ink hover:bg-tint-violet transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Riwayat</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Student Detail & Attempt History Modal */}
      {selectedStudent &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-progress-detail-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedStudentId(null);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto"
          >
            <div className="w-full max-w-2xl rounded-2xl bg-white border border-brand-border p-6 shadow-2xl my-auto max-h-[90vh] overflow-y-auto animate-pop-in space-y-5 font-inter">
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2
                    id="student-progress-detail-title"
                    className="font-sans text-xl font-bold text-brand-text"
                  >
                    Detail Progres: {selectedStudent.studentName}
                  </h2>
                  <p className="text-xs text-brand-muted-strong mt-0.5">
                    Bergabung {formatDate(selectedStudent.joinedAt)} • Aktivitas
                    terakhir {formatDateTime(selectedStudent.lastActiveAt)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedStudentId(null)}
                  aria-label="Tutup detail progres"
                  className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-brand-bg text-brand-text cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 3 Compact Stats */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-tint-yellow/70 p-3 text-center">
                  <p className="text-xs font-medium text-brand-yellow-ink">
                    Total Poin
                  </p>
                  <p className="font-sans text-xl font-bold text-brand-text tabular-nums">
                    {selectedStudent.totalScore}
                  </p>
                </div>
                <div className="rounded-xl bg-tint-green/70 p-3 text-center">
                  <p className="text-xs font-medium text-brand-green-ink">
                    Soal Selesai
                  </p>
                  <p className="font-sans text-xl font-bold text-brand-text tabular-nums">
                    {selectedStudent.completedQuestions}
                  </p>
                </div>
                <div className="rounded-xl bg-tint-violet/70 p-3 text-center">
                  <p className="text-xs font-medium text-brand-primary-ink">
                    Total Percobaan
                  </p>
                  <p className="font-sans text-xl font-bold text-brand-text tabular-nums">
                    {selectedStudent.totalAttempts}
                  </p>
                </div>
              </div>

              {/* Level Completion Breakdown */}
              {selectedStudent.levels.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-brand-muted-strong">
                    Status Per Level
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selectedStudent.levels.map((lvl) => (
                      <div
                        key={lvl.levelId}
                        className="rounded-xl border border-brand-border bg-brand-bg/50 px-3.5 py-2.5 flex items-center justify-between gap-2"
                      >
                        <span className="text-sm font-semibold text-brand-text">
                          Level {lvl.levelNumber}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold tabular-nums ${
                            lvl.status === "completed"
                              ? "bg-tint-green text-brand-green-ink"
                              : lvl.status === "in_progress"
                                ? "bg-tint-blue text-brand-blue-ink"
                                : "bg-white border border-brand-border text-brand-muted-strong"
                          }`}
                        >
                          {lvl.status === "completed"
                            ? `Selesai (${lvl.done}/${lvl.total})`
                            : lvl.status === "in_progress"
                              ? `Berjalan (${lvl.done}/${lvl.total})`
                              : `Belum Mulai (0/${lvl.total})`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Attempt History */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-brand-muted-strong">
                  Riwayat Percobaan Terbaru
                </h3>
                {selectedStudent.recentAttempts.length === 0 ? (
                  <p className="text-sm text-brand-muted-strong italic py-3">
                    Siswa ini belum pernah mengirimkan jawaban.
                  </p>
                ) : (
                  <div className="rounded-xl border border-brand-border overflow-hidden">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-brand-bg/70 border-b border-brand-border text-brand-muted-strong uppercase">
                          <th className="py-2.5 px-3">Soal</th>
                          <th className="py-2.5 px-3">Waktu</th>
                          <th className="py-2.5 px-3">Hasil</th>
                          <th className="py-2.5 px-3 text-right">Skor</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-border">
                        {selectedStudent.recentAttempts.map((att) => (
                          <tr key={att.attemptId}>
                            <td className="py-2.5 px-3 font-medium text-brand-text">
                              L{att.levelNumber} • Soal {att.questionPosition}
                              {att.operationExpression
                                ? ` (${att.operationExpression})`
                                : ""}
                            </td>
                            <td className="py-2.5 px-3 text-brand-muted-strong whitespace-nowrap">
                              {formatDateTime(att.submittedAt)}
                            </td>
                            <td className="py-2.5 px-3">
                              {att.isCorrect ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-tint-green text-brand-green-ink font-semibold">
                                  <Check className="w-3 h-3" />
                                  Benar
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-tint-coral text-brand-coral-ink font-semibold">
                                  <RotateCcw className="w-3 h-3" />
                                  Belum tepat
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-right font-bold tabular-nums text-brand-primary-ink">
                              {att.scoreAwarded > 0
                                ? `+${att.scoreAwarded}`
                                : "0"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
