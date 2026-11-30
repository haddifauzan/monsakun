"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search, Trash2 } from "lucide-react";

export interface StudentRowItem {
  id: string;
  name: string;
  createdAt: string;
  lastActiveAt: string;
  totalScore: number;
  completedQuestions: number;
}

interface StudentTableProps {
  classroomId: string;
  classroomCode: string;
  initialStudents: StudentRowItem[];
}

function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 2) return "Baru saja";
  if (mins < 60) return `${mins} menit lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Kemarin";
  return `${days} hari lalu`;
}

export function StudentTable({
  classroomId,
  classroomCode,
  initialStudents,
}: StudentTableProps) {
  const router = useRouter();
  const [students, setStudents] = useState(initialStudents);
  const [search, setSearch] = useState("");
  const [targetRemove, setTargetRemove] = useState<StudentRowItem | null>(null);
  const [removing, setRemoving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) => s.name.toLowerCase().includes(q));
  }, [students, search]);

  const handleRemove = async () => {
    if (!targetRemove) return;
    setRemoving(true);
    try {
      const res = await fetch(
        `/api/teacher/classrooms/${classroomId}/students/${targetRemove.id}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setStudents((prev) => prev.filter((s) => s.id !== targetRemove.id));
        setTargetRemove(null);
        router.refresh();
      }
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-[#777788] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama siswa..."
          className="w-full h-10 rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-[#333344] placeholder:text-[#777788]/60 focus:border-[#A51BB4] focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#777788]">
            {students.length === 0 ? (
              <>
                Belum ada siswa di kelas ini. Bagikan kode kelas{" "}
                <strong className="font-mono text-[#A51BB4]">
                  {classroomCode}
                </strong>{" "}
                kepada siswa!
              </>
            ) : (
              "Tidak ada siswa yang cocok dengan pencarian."
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-[#777788]">
                  <th className="py-3.5 px-5">Nama Siswa</th>
                  <th className="py-3.5 px-5">Bergabung</th>
                  <th className="py-3.5 px-5">Poin</th>
                  <th className="py-3.5 px-5">Soal Selesai</th>
                  <th className="py-3.5 px-5">Aktivitas Terakhir</th>
                  <th className="py-3.5 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-5 font-semibold text-[#333344]">
                      {student.name}
                    </td>
                    <td className="py-3.5 px-5 text-[#777788]">
                      {formatShortDate(student.createdAt)}
                    </td>
                    <td className="py-3.5 px-5 font-semibold text-[#333344]">
                      {student.totalScore}
                    </td>
                    <td className="py-3.5 px-5 text-[#333344]">
                      {student.completedQuestions}
                    </td>
                    <td className="py-3.5 px-5 text-[#777788]">
                      {formatRelativeTime(student.lastActiveAt)}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => setTargetRemove(student)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#F45B5B]/40 px-3 py-1.5 text-xs font-semibold text-[#C93636] hover:bg-[#FDE0E0]/60 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Keluarkan</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {targetRemove && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 text-[#333344] shadow-2xl">
            <h2 className="font-sans text-lg font-bold text-[#333344]">
              Keluarkan {targetRemove.name}?
            </h2>
            <p className="mt-2 text-sm text-[#777788] leading-relaxed">
              Siswa ini akan dihapus dari daftar kelas. Jika ingin bergabung
              kembali nanti, siswa perlu memasukkan kode kelas lagi.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setTargetRemove(null)}
                disabled={removing}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-[#333344] hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleRemove}
                disabled={removing}
                className="inline-flex items-center gap-2 rounded-xl bg-[#F45B5B] hover:bg-[#E04848] disabled:opacity-60 px-4 py-2 text-sm font-semibold text-white cursor-pointer"
              >
                {removing && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{removing ? "Mengeluarkan..." : "Ya, Keluarkan"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
