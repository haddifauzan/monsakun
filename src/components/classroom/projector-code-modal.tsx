"use client";

import { useState } from "react";
import { Check, Copy, Monitor, X } from "lucide-react";

interface ProjectorCodeModalProps {
  classroomName: string;
  code: string;
}

export function ProjectorCodeModal({
  classroomName,
  code,
}: ProjectorCodeModalProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-xl bg-[#A51BB4] hover:bg-[#8E159B] px-3.5 py-2 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer"
      >
        <Monitor className="w-4 h-4" />
        <span>Mode Proyektor</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mode Proyektor Kode Kelas"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#6827C7]/95 p-6 text-white"
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Tutup Mode Proyektor"
            className="absolute top-6 right-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="max-w-2xl w-full rounded-[28px] bg-white p-8 sm:p-12 text-center text-[#333344] shadow-2xl font-sans">
            <p className="text-sm font-bold uppercase tracking-wider text-[#A51BB4]">
              Bergabung ke {classroomName}
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#333344]">
              Masukkan Kode Kelas Berikut
            </h2>

            <div className="my-8 rounded-2xl border-2 border-dashed border-[#A51BB4]/40 bg-[#F7F5FC] py-8 px-4">
              <p className="font-sans text-5xl sm:text-7xl font-bold tracking-[0.3em] text-[#A51BB4] select-all">
                {code}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-full bg-[#FFC928] hover:bg-[#FFD34E] px-6 py-3 text-base font-bold text-[#333344] shadow-[0_3px_0_#D9A400] cursor-pointer"
              >
                {copied ? (
                  <Check className="w-5 h-5 text-[#0E7A5C]" />
                ) : (
                  <Copy className="w-5 h-5" />
                )}
                <span>{copied ? "Kode Disalin!" : "Salin Kode"}</span>
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full border border-slate-200 px-6 py-3 text-sm font-semibold text-[#777788] hover:bg-slate-50 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
