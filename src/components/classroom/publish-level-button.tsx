"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  CheckCircle2,
  FileEdit,
  Loader2,
  RotateCcw,
  Trash2,
} from "lucide-react";
import {
  MAX_QUESTIONS_PER_LEVEL,
  MIN_QUESTIONS_PER_LEVEL,
} from "@/lib/validations/level";

interface PublishLevelButtonProps {
  levelId: string;
  levelTitle: string;
  classroomId: string;
  status: "draft" | "published" | "archived";
  questionCount: number;
  isLastLevel: boolean;
  attemptCount: number;
  showArchiveAndDelete?: boolean;
  redirectAfterDelete?: boolean;
  onError?: (message: string | null) => void;
}

export function PublishLevelButton({
  levelId,
  levelTitle,
  classroomId,
  status,
  questionCount,
  isLastLevel,
  attemptCount,
  showArchiveAndDelete = false,
  redirectAfterDelete = false,
  onError,
}: PublishLevelButtonProps) {
  const router = useRouter();
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const canPublish =
    questionCount >= MIN_QUESTIONS_PER_LEVEL &&
    questionCount <= MAX_QUESTIONS_PER_LEVEL;
  const canDelete = isLastLevel && attemptCount === 0;

  const reportError = (msg: string | null) => {
    setLocalError(msg);
    onError?.(msg);
  };

  const handleTogglePublish = async () => {
    const nextStatus = status === "published" ? "draft" : "published";
    if (nextStatus === "published" && !canPublish) {
      reportError(
        `Tambahkan minimal ${MIN_QUESTIONS_PER_LEVEL} soal (maks. ${MAX_QUESTIONS_PER_LEVEL}) untuk mempublikasikan level.`
      );
      return;
    }

    reportError(null);
    setUpdatingStatus(true);
    try {
      const res = await fetch(`/api/teacher/levels/${levelId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        reportError(data.error || "Gagal memperbarui status level.");
        return;
      }
      router.refresh();
    } catch {
      reportError("Terjadi kesalahan jaringan saat memperbarui status level.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleToggleArchive = async () => {
    const nextStatus = status === "archived" ? "draft" : "archived";
    reportError(null);
    setArchiving(true);
    try {
      const res = await fetch(`/api/teacher/levels/${levelId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        reportError(data.error || "Gagal memperbarui status arsip level.");
        return;
      }
      router.refresh();
    } catch {
      reportError("Terjadi kesalahan jaringan saat mengarsipkan level.");
    } finally {
      setArchiving(false);
    }
  };

  const handleDelete = async () => {
    reportError(null);
    setDeleting(true);
    try {
      const res = await fetch(`/api/teacher/levels/${levelId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        reportError(data.error || "Gagal menghapus level.");
        setDeleteOpen(false);
        return;
      }
      setDeleteOpen(false);
      if (redirectAfterDelete) {
        router.push(`/teacher/classrooms/${classroomId}/levels`);
      }
      router.refresh();
    } catch {
      reportError("Terjadi kesalahan jaringan saat menghapus level.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {/* Toggle Draft <-> Published */}
        {status !== "archived" && (
          <button
            type="button"
            disabled={
              updatingStatus || (status === "draft" && !canPublish)
            }
            onClick={handleTogglePublish}
            title={
              status === "draft" && !canPublish
                ? `Tambahkan minimal ${MIN_QUESTIONS_PER_LEVEL} soal untuk mempublikasikan level`
                : status === "published"
                  ? "Kembalikan ke Draft"
                  : "Publikasikan Level"
            }
            className={`h-9 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              status === "published"
                ? "bg-[#D5F4EA] border-[#19B98C] text-[#0E7A5C] hover:bg-[#bfead9]"
                : "bg-[#FFF3CC] border-[#FFC928] text-[#9A7000] hover:bg-[#ffe8a3]"
            }`}
          >
            {updatingStatus ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : status === "published" ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <FileEdit className="w-3.5 h-3.5" />
            )}
            <span>{status === "published" ? "Published" : "Draft"}</span>
          </button>
        )}

        {/* Archive / Restore */}
        {showArchiveAndDelete && (
          <button
            type="button"
            disabled={archiving}
            onClick={handleToggleArchive}
            className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-[#777788] hover:text-[#333344] hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {archiving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : status === "archived" ? (
              <RotateCcw className="w-3.5 h-3.5" />
            ) : (
              <Archive className="w-3.5 h-3.5" />
            )}
            <span>{status === "archived" ? "Aktifkan (Draft)" : "Arsipkan"}</span>
          </button>
        )}

        {/* Safe Delete */}
        {showArchiveAndDelete && (
          <button
            type="button"
            disabled={!canDelete}
            onClick={() => setDeleteOpen(true)}
            title={
              !isLastLevel
                ? "Hanya level paling akhir yang dapat dihapus agar urutan tetap berurutan"
                : attemptCount > 0
                  ? `Level sudah memiliki ${attemptCount} percobaan siswa. Gunakan Arsipkan.`
                  : "Hapus level ini secara permanen"
            }
            className="h-9 px-3 rounded-lg border border-[#F45B5B]/40 bg-white text-xs font-semibold text-[#C93636] hover:bg-[#FDE0E0]/60 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Hapus</span>
          </button>
        )}
      </div>

      {!onError && localError && (
        <p className="text-xs font-medium text-[#C93636] max-w-md text-right">
          {localError}
        </p>
      )}

      {/* Delete Confirmation Modal */}
      {deleteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#333344]/55"
          role="dialog"
          aria-modal="true"
          onClick={() => !deleting && setDeleteOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1.5">
              <h3 className="font-sans text-lg font-bold text-[#333344]">
                Hapus Level Secara Permanen?
              </h3>
              <p className="text-sm text-[#777788] leading-relaxed">
                Anda akan menghapus <strong className="text-[#333344]">{levelTitle}</strong> beserta
                penempatan soal di dalamnya. Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteOpen(false)}
                className="h-9 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-[#777788] hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="h-9 px-4 rounded-xl bg-[#F45B5B] text-white text-xs font-semibold hover:bg-[#d94444] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Ya, Hapus Level</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
