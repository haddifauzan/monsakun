import { Layers, Sparkles } from "lucide-react";
import {
  LEVEL_DIFFICULTY_LABELS,
  LEVEL_FORMULA_EXAMPLES,
  REQUIRED_SLOTS,
} from "@/lib/validations/level";

interface LevelReasoningBannerProps {
  levelNumber: number;
  title: string;
  description: string;
  status: "draft" | "published" | "archived";
}

export function LevelReasoningBanner({
  levelNumber,
  title,
  description,
  status,
}: LevelReasoningBannerProps) {
  const difficulty = LEVEL_DIFFICULTY_LABELS[levelNumber] || "Standar";
  const formulaExample = LEVEL_FORMULA_EXAMPLES[levelNumber];

  const statusConfig =
    status === "published"
      ? {
          label: "Published",
          className: "bg-[#D5F4EA] text-[#0E7A5C] border-[#19B98C]/40",
          dotClassName: "bg-[#19B98C]",
        }
      : status === "archived"
        ? {
            label: "Diarsipkan",
            className: "bg-slate-100 text-[#777788] border-slate-200",
            dotClassName: "bg-[#777788]",
          }
        : {
            label: "Draft",
            className: "bg-[#FFF3CC] text-[#9A7000] border-[#FFC928]/60",
            dotClassName: "bg-[#D9A400]",
          };

  return (
    <div className="rounded-2xl border border-[#A51BB4]/20 bg-white p-5 sm:p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <div className="w-12 h-12 rounded-2xl bg-[#E9DEFA] text-[#6827C7] font-sans font-bold text-2xl flex items-center justify-center shrink-0">
          {levelNumber}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-sans text-xl sm:text-2xl font-bold text-[#333344]">
              {title}
            </h1>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusConfig.className}`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${statusConfig.dotClassName}`}
              />
              {statusConfig.label}
            </span>

            <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F5FC] border border-slate-200 px-2.5 py-0.5 text-xs font-semibold text-[#6827C7]">
              <Layers className="w-3 h-3" />
              {REQUIRED_SLOTS} Slot Kartu
            </span>

            <span className="inline-flex items-center gap-1 rounded-full bg-[#F3D9F6]/60 px-2.5 py-0.5 text-xs font-semibold text-[#A51BB4]">
              <Sparkles className="w-3 h-3" />
              {difficulty}
            </span>
          </div>

          <p className="text-sm text-[#777788] leading-relaxed">
            {description}
          </p>

          {formulaExample && (
            <div className="inline-flex items-center gap-2 rounded-xl bg-[#F7F5FC] border border-slate-200/80 px-3 py-1.5 text-xs">
              <span className="font-semibold text-[#777788]">Contoh rumus:</span>
              <span className="font-mono font-bold text-[#6827C7]">
                {formulaExample}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
