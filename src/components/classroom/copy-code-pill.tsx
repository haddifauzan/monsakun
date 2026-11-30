"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyCodePill({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title="Salin kode kelas"
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1 text-xs font-mono font-bold text-[#333344] transition-colors cursor-pointer"
    >
      <span>{code}</span>
      {copied ? (
        <Check className="w-3.5 h-3.5 text-[#19B98C]" />
      ) : (
        <Copy className="w-3.5 h-3.5 text-[#777788]" />
      )}
    </button>
  );
}
