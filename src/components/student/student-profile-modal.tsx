"use client";

import { useState } from "react";
import { User, X } from "lucide-react";
import { StarSticker } from "@/components/common/kawaii-stickers";
import { LeaveClassroomDialog } from "@/components/student/leave-classroom-dialog";

interface StudentProfileModalProps {
  name: string;
  classroomName: string;
  joinedDate: string;
  totalScore: number;
  completedQuestions: number;
}

export function StudentProfileModal({
  name,
  classroomName,
  joinedDate,
  totalScore,
  completedQuestions,
}: StudentProfileModalProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#333344] shadow-sm hover:bg-slate-50 transition-colors cursor-pointer"
      >
        <User className="w-4 h-4 text-[#A51BB4]" />
        <span>{name}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-profile-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-[28px] bg-white p-6 sm:p-7 text-[#333344] shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-5">
              <h2
                id="student-profile-title"
                className="text-xl font-bold text-[#333344]"
              >
                Profilku
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup profil"
                className="w-9 h-9 rounded-full bg-[#F7F5FC] hover:bg-[#E9DEFA] flex items-center justify-center text-[#333344] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Identity Card */}
            <div className="rounded-2xl bg-[#F3EEFC] p-4 flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center shrink-0">
                <StarSticker className="w-10 h-10" />
              </div>
              <div className="min-w-0">
                <p className="text-lg font-bold text-[#333344] truncate">
                  {name}
                </p>
                <p className="text-sm text-[#777788] truncate">
                  {classroomName}
                </p>
                <p className="text-xs text-[#777788] mt-0.5">
                  Bergabung sejak {joinedDate}
                </p>
              </div>
            </div>

            {/* 2-Column Stats */}
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="rounded-2xl bg-[#FFF3CC] p-4 text-center">
                <p className="text-xs font-bold text-[#B37E00]">Total Poin</p>
                <p className="mt-1 text-2xl font-bold text-[#333344]">
                  {totalScore}
                </p>
              </div>
              <div className="rounded-2xl bg-[#E1F7EE] p-4 text-center">
                <p className="text-xs font-bold text-[#0E7A5C]">Soal Selesai</p>
                <p className="mt-1 text-2xl font-bold text-[#333344]">
                  {completedQuestions}
                </p>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-slate-100 my-5" />

            {/* Leave Classroom Action */}
            <LeaveClassroomDialog
              classroomName={classroomName}
              triggerLabel="Keluar dari Kelas"
              triggerClassName="w-full inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#F45B5B] py-3 text-sm font-bold text-[#C93636] hover:bg-[#FDE0E0]/50 transition-colors cursor-pointer"
            />
          </div>
        </div>
      )}
    </>
  );
}
