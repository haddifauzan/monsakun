import { Trophy } from "lucide-react";
import type { ClassroomLeaderboardEntry } from "@/lib/progress-leaderboard";

interface LeaderboardTableProps {
  classroomCode: string;
  entries: ClassroomLeaderboardEntry[];
}

function formatCompletedTime(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function LeaderboardTable({
  classroomCode,
  entries,
}: LeaderboardTableProps) {
  if (entries.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-10 text-center space-y-2">
        <Trophy className="w-10 h-10 text-[#777788] mx-auto opacity-60" />
        <h2 className="font-sans text-lg font-bold text-[#333344]">
          Belum ada data peringkat
        </h2>
        <p className="text-sm text-[#777788] max-w-md mx-auto">
          Bagikan kode kelas{" "}
          <span className="font-mono font-bold text-[#6827C7]">
            {classroomCode}
          </span>{" "}
          kepada siswa agar papan skor kelas mulai terisi.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3 font-inter">
      <div className="bg-white rounded-xl border border-brand-border overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-brand-border bg-brand-bg/70 text-xs font-semibold uppercase text-brand-muted-strong">
                <th className="py-3 px-4 w-24">Peringkat</th>
                <th className="py-3 px-4">Nama Siswa</th>
                <th className="py-3 px-4">Total Poin</th>
                <th className="py-3 px-4">Soal Selesai</th>
                <th className="py-3 px-4">Total Percobaan</th>
                <th className="py-3 px-4 text-right">Selesai Terakhir</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {entries.map((entry) => (
                <tr
                  key={entry.studentId}
                  className="hover:bg-tint-violet/30 transition-colors"
                >
                  <td className="py-3 px-4 font-bold tabular-nums">
                    <span
                      className={`inline-flex items-center justify-center min-w-[36px] px-2 py-0.5 rounded-full text-xs font-bold ${
                        entry.rank === 1
                          ? "bg-tint-yellow text-brand-yellow-ink"
                          : entry.rank === 2
                            ? "bg-tint-violet text-brand-primary-ink"
                            : entry.rank === 3
                              ? "bg-tint-coral text-brand-coral-ink"
                              : "bg-brand-bg text-brand-text"
                      }`}
                    >
                      #{entry.rank}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-semibold text-brand-text">
                    {entry.studentName}
                  </td>
                  <td className="py-3 px-4 font-bold tabular-nums text-brand-primary-ink">
                    {entry.totalScore}
                  </td>
                  <td className="py-3 px-4 tabular-nums">
                    {entry.completedQuestions}
                  </td>
                  <td className="py-3 px-4 tabular-nums text-brand-muted-strong">
                    {entry.totalAttempts}
                  </td>
                  <td className="py-3 px-4 text-right text-xs text-brand-muted-strong whitespace-nowrap">
                    {formatCompletedTime(entry.lastCompletedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-brand-muted-strong">
        Aturan peringkat: Total skor terbaik tertinggi → Jumlah soal selesai
        terbanyak → Jumlah percobaan lebih sedikit → Waktu penyelesaian lebih
        awal.
      </p>
    </div>
  );
}
