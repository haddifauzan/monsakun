"use client";

import { useMemo, useState } from "react";
import { BookOpen, Eye, Lightbulb, Search } from "lucide-react";
import {
  QuestionPreviewDialog,
  type PreviewQuestionItem,
} from "@/components/questions/question-preview-dialog";

export interface BankLevelTemplate {
  level_number: number;
  title: string;
  description: string;
}

interface QuestionBankViewProps {
  questions: PreviewQuestionItem[];
  templates: BankLevelTemplate[];
}

export function QuestionBankView({
  questions,
  templates,
}: QuestionBankViewProps) {
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState<string>("all");
  const [previewQuestion, setPreviewQuestion] =
    useState<PreviewQuestionItem | null>(null);

  const countByLevel = useMemo(() => {
    const map = new Map<number, number>();
    for (const q of questions) {
      map.set(q.levelNumber, (map.get(q.levelNumber) || 0) + 1);
    }
    return map;
  }, [questions]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return questions.filter((q) => {
      const matchLevel =
        levelFilter === "all" || String(q.levelNumber) === levelFilter;
      const matchSearch =
        !keyword ||
        q.operationExpression.toLowerCase().includes(keyword) ||
        q.instruction.toLowerCase().includes(keyword) ||
        q.cards.some((c) => c.content.toLowerCase().includes(keyword));
      return matchLevel && matchSearch;
    });
  }, [questions, levelFilter, search]);

  const activeTemplate =
    levelFilter !== "all"
      ? templates.find((t) => String(t.level_number) === levelFilter)
      : null;

  return (
    <div className="space-y-5">
      {/* Page Title */}
      <div>
        <h1 className="font-sans text-2xl sm:text-3xl font-bold text-[#333344]">
          Bank Soal (Referensi Guru)
        </h1>
        <p className="text-sm text-[#777788] mt-1">
          Koleksi {questions.length} soal cerita bawaan berstandar MONSAKUN
          untuk Level 1 hingga Level 5 yang siap disematkan ke kelas Anda.
        </p>
      </div>

      {/* Pedagogical Reference Banner */}
      <div className="p-4 rounded-2xl bg-[#A51BB4] border border-[#8C159A] text-white text-sm flex items-start gap-3 shadow-xs">
        <BookOpen className="w-5 h-5 shrink-0 mt-0.5 text-white" />
        <div>
          <p className="font-bold text-white">Panduan Penggunaan Bank Soal</p>
          <p className="text-xs text-white/95 mt-0.5 leading-relaxed">
            Soal-soal di bawah dikelompokkan berdasarkan tingkatan Level 1
            hingga Level 5. Klik <strong>Preview</strong> untuk melihat opsi
            kartu, petunjuk, dan kunci jawabannya. Untuk menyematkan soal ke
            kelas, buka menu <strong>Kelas → Level &amp; Soal → Detail Level</strong>{" "}
            lalu klik <strong>Pilih dari Bank Soal</strong>.
          </p>
        </div>
      </div>

      {/* Level Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setLevelFilter("all")}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
            levelFilter === "all"
              ? "bg-[#A51BB4] border-[#A51BB4] text-white shadow-xs"
              : "bg-white border-[#D4CCE6] text-[#4A4A5E] hover:border-[#A51BB4] hover:text-[#A51BB4]"
          }`}
        >
          Semua Level ({questions.length})
        </button>

        {templates.map((tpl) => {
          const isActive = levelFilter === String(tpl.level_number);
          const count = countByLevel.get(tpl.level_number) || 0;
          return (
            <button
              key={tpl.level_number}
              type="button"
              onClick={() => setLevelFilter(String(tpl.level_number))}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                isActive
                  ? "bg-[#A51BB4] border-[#A51BB4] text-white shadow-xs"
                  : "bg-white border-[#D4CCE6] text-[#4A4A5E] hover:border-[#A51BB4] hover:text-[#A51BB4]"
              }`}
            >
              Level {tpl.level_number} ({count})
            </button>
          );
        })}
      </div>

      {/* Active Level Reasoning Info */}
      {activeTemplate && (
        <div className="p-3.5 rounded-xl bg-white border border-[#D4CCE6] text-xs text-[#4A4A5E] leading-relaxed">
          <strong className="text-[#333344]">{activeTemplate.title}:</strong>{" "}
          {activeTemplate.description}
        </div>
      )}

      {/* Search Control */}
      <div className="bg-white p-4 rounded-2xl border border-[#D4CCE6] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative max-w-sm w-full">
          <Search className="w-4 h-4 text-[#5A5A70] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari rumus, instruksi, atau isi kartu..."
            className="h-9 pl-9 pr-3 rounded-xl border border-[#C9BFE0] bg-white text-sm text-[#333344] placeholder:text-[#777788] w-full focus:outline-none focus:border-[#A51BB4]"
          />
        </div>
        <p className="text-xs font-medium text-[#5A5A70]">
          Menampilkan <strong className="text-[#333344]">{filtered.length}</strong>{" "}
          dari {questions.length} soal bawaan
        </p>
      </div>

      {/* Questions Table */}
      <div className="bg-white rounded-2xl border border-[#D4CCE6] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#D4CCE6] bg-[#EFEAF9] text-xs font-bold uppercase text-[#4A4A5E]">
                <th className="py-3 px-4">Rumus &amp; Level</th>
                <th className="py-3 px-4">Slot / Opsi Kartu</th>
                <th className="py-3 px-4">Kunci Jawaban</th>
                <th className="py-3 px-4">Petunjuk</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E0F2]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-10 px-4 text-center text-sm text-[#5A5A70]"
                  >
                    Tidak ada soal bawaan yang cocok dengan filter atau kata
                    kunci Anda.
                  </td>
                </tr>
              ) : (
                filtered.map((q) => (
                  <tr
                    key={q.id}
                    className="hover:bg-[#F5F0FC] transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-[#6827C7] text-base tabular-nums">
                          {q.operationExpression}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#A51BB4] text-white text-[11px] font-bold">
                          Level {q.levelNumber}
                        </span>
                      </div>
                      <p className="text-xs text-[#5A5A70] mt-1 line-clamp-1">
                        {q.instruction}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 text-xs tabular-nums whitespace-nowrap">
                      <span className="font-bold text-[#6827C7]">
                        {q.requiredSlots} slot susunan
                      </span>
                      <p className="text-[#5A5A70] text-[11px] font-medium">
                        {q.cards.length} opsi kartu
                      </p>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {q.acceptedSequences.map((sig) => (
                          <span
                            key={sig}
                            className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#19B98C] text-white"
                          >
                            {sig}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {q.hint ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFC928] text-[#333344] text-xs font-bold">
                          <Lightbulb className="w-3 h-3" />
                          Ada
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-[#5A5A70]">
                          Tidak ada
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setPreviewQuestion(q)}
                        className="h-8 px-3 rounded-lg border border-[#C9BFE0] bg-white text-xs font-semibold text-[#333344] inline-flex items-center gap-1.5 hover:bg-[#EFEAF9] hover:border-[#6827C7] hover:text-[#6827C7] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <QuestionPreviewDialog
        question={previewQuestion}
        onClose={() => setPreviewQuestion(null)}
      />
    </div>
  );
}
