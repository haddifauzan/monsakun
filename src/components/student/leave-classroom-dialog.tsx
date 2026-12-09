"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";
import { playSound } from "@/lib/student-sound";

interface LeaveClassroomDialogProps {
  classroomName: string;
  triggerLabel?: string;
  triggerClassName?: string;
}

export function LeaveClassroomDialog({
  classroomName,
  triggerLabel = "Keluar dari kelas",
  triggerClassName,
}: LeaveClassroomDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLeave = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/student/leave", { method: "POST" });
      if (res.ok) {
        setOpen(false);
        router.push("/join");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          playSound("select");
          setOpen(true);
        }}
        className={
          triggerClassName ||
          "inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#F45B5B] px-5 py-2.5 text-sm font-bold text-[#C93636] hover:bg-[#FDE0E0]/60 transition-colors cursor-pointer"
        }
      >
        <LogOut className="w-4 h-4" />
        <span>{triggerLabel}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="leave-classroom-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-[28px] bg-white p-6 sm:p-7 text-[#333344] shadow-2xl">
            <h2
              id="leave-classroom-title"
              className="text-xl font-bold text-[#333344]"
            >
              Keluar dari {classroomName}?
            </h2>
            <p className="mt-2 text-sm text-[#777788] leading-relaxed">
              Riwayat skor dan progresmu tetap tersimpan untuk guru, tetapi kamu
              perlu memasukkan kode kelas lagi jika ingin bergabung kembali atau
              pindah ke kelas lain.
            </p>

            <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  playSound("back");
                  setOpen(false);
                }}
                disabled={loading}
                className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-[#333344] hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleLeave}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#F45B5B] hover:bg-[#E04848] disabled:opacity-60 px-5 py-2.5 text-sm font-bold text-white transition-colors cursor-pointer"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{loading ? "Keluar..." : "Ya, Keluar Kelas"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
