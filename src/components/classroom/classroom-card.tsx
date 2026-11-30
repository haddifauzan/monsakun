"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy } from "lucide-react";

export interface ClassroomSummaryItem {
  id: string;
  name: string;
  description: string;
  code: string;
  status: "active" | "archived";
  studentCount: number;
  totalLevels: number;
  publishedLevels: number;
}

export function ClassroomCard({ classroom }: { classroom: ClassroomSummaryItem }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(classroom.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs hover:border-[#A51BB4]/40 transition-colors flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-sans text-lg font-bold text-[#333344] truncate">
            {classroom.name}
          </h3>
          <p className="mt-1 text-sm text-[#777788] line-clamp-2">
            {classroom.description || "Belum ada deskripsi kelas."}
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          title="Salin kode kelas"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1 text-xs font-mono font-bold text-[#333344] shrink-0 transition-colors cursor-pointer"
        >
          <span>{classroom.code}</span>
          {copied ? (
            <Check className="w-3.5 h-3.5 text-[#19B98C]" />
          ) : (
            <Copy className="w-3.5 h-3.5 text-[#777788]" />
          )}
        </button>
      </div>

      <div className="flex items-center justify-between pt-2 text-xs sm:text-sm">
        <div className="flex items-center gap-3 text-[#777788]">
          <span>
            <strong className="text-[#333344]">{classroom.studentCount}</strong>{" "}
            siswa
          </span>
          <span>
            <strong className="text-[#333344]">
              {classroom.publishedLevels}/{classroom.totalLevels}
            </strong>{" "}
            level aktif
          </span>
        </div>

        <Link
          href={`/teacher/classrooms/${classroom.id}`}
          className="inline-flex items-center gap-1 font-semibold text-[#A51BB4] hover:underline"
        >
          <span>Buka</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
