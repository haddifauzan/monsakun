"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Eye,
  Loader2,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Trash2,
  X,
  CheckCircle2,
} from "lucide-react";
import {
  MAX_QUESTIONS_PER_LEVEL,
  MIN_QUESTIONS_PER_LEVEL,
  REQUIRED_SLOTS,
} from "@/lib/validations/level";
import { LiveQuestionPreview } from "@/components/questions/live-question-preview";
import {
  QuestionPreviewModal,
  type PreviewQuestionItem,
} from "@/components/questions/question-preview-modal";

const CARD_LETTERS = ["A", "B", "C", "D", "E", "F", "G"] as const;
const MIN_CARDS = 5;
const MAX_CARDS = 7;

const LEVEL_DESCRIPTIONS: Record<number, string> = {
  1: "Rumus di layar searah langsung dengan alur cerita. Melatih struktur 3 kalimat dasar pada tipe cerita Combine, Increase, Decrease, dan Compare.",
  2: "Angka yang dicari berada di tengah rumus penjumlahan. Melatih siswa menyusun cerita dengan bagian yang belum diketahui.",
  3: "Angka yang dicari berada di tengah rumus pengurangan. Melatih pemahaman hubungan bagian dan keseluruhan pada cerita pengurangan.",
  4: "Rumus pengurangan yang menuntut cerita bertipe penambahan atau penggabungan (reverse thinking).",
  5: "Rumus penjumlahan yang menuntut cerita bertipe pengurangan atau perbandingan (tantangan tingkat lanjut).",
};

export interface EditableQuestionInitialData {
  questionId: string;
  operationExpression: string;
  instruction: string;
  hint: string;
  cards: { code: string; content: string }[];
  acceptedSequences: string[][];
}

export interface EditorLevelQuestionRow {
  levelQuestionId: string;
  questionId: string;
  position: number;
  isDefault: boolean;
  levelNumber: number;
  operationExpression: string;
  instruction: string;
  hint: string | null;
  cards: { code: string; content: string; position: number }[];
  acceptedSequences: string[];
}

export interface ReferenceQuestionItem {
  id: string;
  levelNumber: number;
  operationExpression: string;
  instruction: string;
  hint: string | null;
  cards: { code: string; content: string; position: number }[];
  acceptedSequences: string[];
}

interface QuestionEditorFormProps {
  mode: "create" | "edit";
  classroomId: string;
  classroomName: string;
  levelId: string;
  levelNumber: number;
  levelTitle?: string;
  levelDescription?: string | null;
  initialData?: EditableQuestionInitialData;
  existingQuestions: EditorLevelQuestionRow[];
  referenceQuestions: ReferenceQuestionItem[];
}

interface CardDraft {
  id: string;
  content: string;
}

function makeDefaultCards(): CardDraft[] {
  return [
    { id: "c1", content: "" },
    { id: "c2", content: "" },
    { id: "c3", content: "" },
    { id: "c4", content: "" },
    { id: "c5", content: "" },
  ];
}

export function QuestionEditorForm({
  mode,
  classroomId,
  classroomName,
  levelId,
  levelNumber,
  levelDescription,
  initialData,
  existingQuestions: initialExistingQuestions,
  referenceQuestions,
}: QuestionEditorFormProps) {
  const router = useRouter();
  const nextCardIdRef = useRef(1);
  const [operationExpression, setOperationExpression] = useState(
    initialData?.operationExpression ?? ""
  );
  const [instruction, setInstruction] = useState(
    initialData?.instruction ??
      "Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus."
  );
  const [hint, setHint] = useState(initialData?.hint ?? "");
  const [cards, setCards] = useState<CardDraft[]>(() => {
    if (initialData?.cards?.length) {
      return initialData.cards.map((c, idx) => ({
        id: `init-${idx}-${c.code}`,
        content: c.content,
      }));
    }
    return makeDefaultCards();
  });
  const [sequences, setSequences] = useState<string[][]>(() => {
    if (initialData?.acceptedSequences?.length) {
      return initialData.acceptedSequences;
    }
    return [["A", "B", "C"]];
  });

  const [existingQuestions, setExistingQuestions] = useState<
    EditorLevelQuestionRow[]
  >(initialExistingQuestions);
  const [submitting, setSubmitting] = useState(false);
  const [deletingLqId, setDeletingLqId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Reference Drawer state
  const [referenceDrawerOpen, setReferenceDrawerOpen] = useState(false);
  const [drawerLevelFilter, setDrawerLevelFilter] =
    useState<number>(levelNumber);

  // Preview Modal state (for bottom list & reference drawer)
  const [modalPreviewItem, setModalPreviewItem] =
    useState<PreviewQuestionItem | null>(null);

  const shortLevelLabel = `Level ${levelNumber}`;
  const isLevelFull =
    mode === "create" && existingQuestions.length >= MAX_QUESTIONS_PER_LEVEL;
  const meetsMinQuestions = existingQuestions.length >= MIN_QUESTIONS_PER_LEVEL;

  const availableCodes: string[] = cards.map(
    (_, idx) => CARD_LETTERS[idx] ?? String(idx + 1)
  );
  const previewCards = cards.map((card, idx) => ({
    code: availableCodes[idx],
    content: card.content,
  }));

  const drawerReferenceQuestions = referenceQuestions.filter(
    (q) => q.levelNumber === drawerLevelFilter
  );

  function handleAddCard() {
    if (cards.length >= MAX_CARDS) return;
    const id = `c-added-${nextCardIdRef.current++}`;
    setCards((prev) => [...prev, { id, content: "" }]);
  }

  function handleRemoveCard(idxToRemove: number) {
    if (cards.length <= MIN_CARDS) return;
    const oldCodeToNewCode = new Map<string, string>();
    let newIdx = 0;
    for (let i = 0; i < cards.length; i++) {
      if (i === idxToRemove) continue;
      oldCodeToNewCode.set(CARD_LETTERS[i], CARD_LETTERS[newIdx]);
      newIdx++;
    }

    const nextLength = cards.length - 1;
    const nextCodes: string[] = CARD_LETTERS.slice(0, nextLength);
    setCards((prev) => prev.filter((_, idx) => idx !== idxToRemove));
    setSequences((prev) =>
      prev.map((seq) => {
        const remapped = seq.map((code) => oldCodeToNewCode.get(code) ?? "");
        const used = new Set(remapped.filter(Boolean));
        return remapped.map((code) => {
          if (code) return code;
          const fallback = nextCodes.find((c) => !used.has(c)) ?? nextCodes[0];
          used.add(fallback);
          return fallback;
        });
      })
    );
  }

  function handleCardChange(idx: number, value: string) {
    setCards((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, content: value } : c))
    );
  }

  function handleAddSequence() {
    if (sequences.length >= 6) {
      setErrorMessage("Maksimal 6 variasi kunci jawaban.");
      return;
    }
    const existingSigs = new Set(sequences.map((s) => s.join("-")));
    const base = sequences[0] ?? ["A", "B", "C"];
    const candidates: string[][] = [
      [base[1] ?? "B", base[0] ?? "A", base[2] ?? "C"],
      [base[0] ?? "A", base[2] ?? "C", base[1] ?? "B"],
      [base[2] ?? "C", base[1] ?? "B", base[0] ?? "A"],
      [availableCodes[0], availableCodes[1], availableCodes[3] ?? availableCodes[2]],
      [availableCodes[0], availableCodes[2], availableCodes[3] ?? availableCodes[1]],
      [availableCodes[1], availableCodes[2], availableCodes[3] ?? availableCodes[0]],
    ];
    const nextSeq =
      candidates.find(
        (cand) => new Set(cand).size === 3 && !existingSigs.has(cand.join("-"))
      ) ?? [availableCodes[0], availableCodes[1], availableCodes[2]];
    setSequences((prev) => [...prev, nextSeq]);
  }

  function handleSequenceSlotChange(
    seqIdx: number,
    slotIdx: number,
    newCode: string
  ) {
    setSequences((prev) =>
      prev.map((seq, i) => {
        if (i !== seqIdx) return seq;
        if (seq.some((code, idx) => idx !== slotIdx && code === newCode)) {
          return seq;
        }
        return seq.map((code, sIdx) => (sIdx === slotIdx ? newCode : code));
      })
    );
  }

  function handleRemoveSequence(seqIdx: number) {
    if (sequences.length <= 1) return;
    setSequences((prev) => prev.filter((_, i) => i !== seqIdx));
  }

  function applyReferenceTemplate(refQ: ReferenceQuestionItem) {
    setOperationExpression(refQ.operationExpression);
    setInstruction(refQ.instruction);
    setHint(
      refQ.hint?.trim() ||
        "Perhatikan kata kunci dan alur cerita pada setiap kartu kalimat agar sesuai dengan rumus."
    );
    const nextCards = refQ.cards.slice(0, MAX_CARDS).map((c) => ({
      id: `ref-${nextCardIdRef.current++}`,
      content: c.content,
    }));
    while (nextCards.length < MIN_CARDS) {
      nextCards.push({ id: `ref-pad-${nextCardIdRef.current++}`, content: "" });
    }
    setCards(nextCards);

    const parsedSeqs = refQ.acceptedSequences
      .map((sig) => sig.split("-").filter(Boolean))
      .filter((arr) => arr.length === 3);
    setSequences(parsedSeqs.length > 0 ? parsedSeqs : [["A", "B", "C"]]);

    setErrorMessage(null);
    setReferenceDrawerOpen(false);
    setStatusMessage("Contoh soal referensi dimuat ke formulir. Silakan sesuaikan!");
  }

  async function handleDeleteExistingQuestion(row: EditorLevelQuestionRow) {
    const confirmed = window.confirm(
      `Hapus soal "${row.operationExpression}" dari ${shortLevelLabel}?`
    );
    if (!confirmed) return;

    setDeletingLqId(row.levelQuestionId);
    setErrorMessage(null);
    try {
      const res = await fetch(
        `/api/teacher/levels/${levelId}/questions/${row.levelQuestionId}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || "Gagal menghapus soal dari level.");
        return;
      }
      setExistingQuestions((prev) =>
        prev.filter((item) => item.levelQuestionId !== row.levelQuestionId)
      );
      setStatusMessage("Soal berhasil dihapus dari level.");
      router.refresh();
    } catch {
      setErrorMessage("Terjadi kesalahan jaringan saat menghapus soal.");
    } finally {
      setDeletingLqId(null);
    }
  }

  function validateForm(): string | null {
    if (operationExpression.trim().length < 3) {
      return "Rumus target wajib diisi (contoh: 15 + 12 = ?).";
    }
    if (instruction.trim().length < 5) {
      return "Instruksi soal minimal 5 karakter.";
    }
    if (cards.length < MIN_CARDS || cards.length > MAX_CARDS) {
      return `Jumlah kartu kalimat harus antara ${MIN_CARDS} hingga ${MAX_CARDS} kartu.`;
    }
    for (let i = 0; i < cards.length; i++) {
      if (cards[i].content.trim().length < 3) {
        return `Isi kalimat Kartu ${availableCodes[i]} minimal 3 karakter.`;
      }
    }
    if (sequences.length < 1) {
      return "Minimal harus ada 1 kunci urutan jawaban.";
    }
    const seen = new Set<string>();
    for (let i = 0; i < sequences.length; i++) {
      const seq = sequences[i];
      if (seq.length !== 3 || new Set(seq).size !== 3) {
        return `Urutan ${i + 1} harus memilih 3 kartu yang berbeda.`;
      }
      const sig = seq.join("-");
      if (seen.has(sig)) {
        return `Urutan ${i + 1} (${sig}) duplikat dengan kunci jawaban lain.`;
      }
      seen.add(sig);
    }
    if (hint.trim().length < 5) {
      return "Petunjuk (hint) wajib diisi minimal 5 karakter.";
    }
    if (hint.trim().length > 300) {
      return "Petunjuk (hint) maksimal 300 karakter.";
    }
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (isLevelFull) {
      setErrorMessage(
        `Level ini sudah mencapai batas maksimal ${MAX_QUESTIONS_PER_LEVEL} soal.`
      );
      return;
    }

    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setSubmitting(true);
    setStatusMessage(null);
    try {
      const payload = {
        level_number: levelNumber,
        operation_expression: operationExpression.trim(),
        instruction: instruction.trim(),
        required_slots: REQUIRED_SLOTS,
        hint: hint.trim(),
        cards: cards.map((card, idx) => ({
          code: availableCodes[idx],
          content: card.content.trim(),
          position: idx + 1,
        })),
        accepted_sequences: sequences.map((seq) => ({
          card_codes: seq,
        })),
      };

      const endpoint =
        mode === "create"
          ? `/api/teacher/levels/${levelId}/questions/custom`
          : `/api/teacher/questions/${initialData?.questionId}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        const msg = data.error || "Gagal menyimpan soal mandiri.";
        setErrorMessage(msg);
        return;
      }

      setStatusMessage(
        mode === "create"
          ? `Soal mandiri berhasil disimpan ke ${shortLevelLabel}!`
          : "Perubahan soal mandiri berhasil disimpan!"
      );
      router.push(`/teacher/classrooms/${classroomId}/levels/${levelId}`);
      router.refresh();
    } catch {
      const msg = "Terjadi kesalahan jaringan saat menyimpan soal.";
      setErrorMessage(msg);
    } finally {
      setSubmitting(false);
    }
  }

  const resolvedLevelDesc =
    levelDescription?.trim() ||
    LEVEL_DESCRIPTIONS[levelNumber] ||
    "Susun 3 kartu kalimat menjadi soal cerita matematika yang tepat.";

  return (
    <div className="space-y-6">
      {/* Top Action Bar matching prototype */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/teacher/classrooms/${classroomId}/levels/${levelId}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A51BB4] hover:text-[#7E128B] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>
            Kembali ke {classroomName} ({shortLevelLabel})
          </span>
        </Link>

        <button
          type="button"
          onClick={() => {
            setDrawerLevelFilter(levelNumber);
            setReferenceDrawerOpen(true);
          }}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#A51BB4] bg-white px-4 text-sm font-semibold text-[#A51BB4] hover:bg-[#F9F1FB] transition-colors cursor-pointer"
        >
          <BookOpen className="h-4 w-4" />
          <span>Buka Contoh Soal Referensi</span>
        </button>
      </div>

      {/* Level Info Banner Card matching prototype */}
      <div className="rounded-2xl border border-[#E5E2EE] bg-white p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#A51BB4] font-fredoka text-base font-bold text-white shadow-xs">
            L{levelNumber}
          </div>
          <div className="space-y-1">
            <h1 className="font-fredoka text-xl font-bold text-[#333344] leading-tight">
              {classroomName} › {shortLevelLabel}
              {mode === "edit" && (
                <span className="ml-2 inline-flex items-center rounded-full bg-[#6827C7] px-2.5 py-0.5 text-xs font-semibold text-white align-middle">
                  Mode Edit
                </span>
              )}
            </h1>
            <p className="text-xs sm:text-sm text-[#6B6780] max-w-2xl leading-relaxed">
              {resolvedLevelDesc}
            </p>
            <p className="text-xs text-[#6B6780]">
              Aturan level:{" "}
              <span className="font-semibold text-[#333344]">
                3 slot jawaban wajib • 5–7 opsi kartu • Min. 3, Maks. 10 soal
              </span>
            </p>
          </div>
        </div>

        <div className="shrink-0">
          {meetsMinQuestions ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#19B98C] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs">
              <span className="h-2 w-2 rounded-full bg-white" />
              <span>
                {existingQuestions.length}/{MAX_QUESTIONS_PER_LEVEL} Soal (Siap
                Publish)
              </span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFC928] px-3.5 py-1.5 text-xs font-bold text-[#333344] shadow-xs">
              <span className="h-2 w-2 rounded-full bg-[#333344]" />
              <span>
                {existingQuestions.length}/{MAX_QUESTIONS_PER_LEVEL} Soal (Min.{" "}
                {MIN_QUESTIONS_PER_LEVEL} untuk publish)
              </span>
            </span>
          )}
        </div>
      </div>

      {/* Main 2-Column Layout: Form (Left) + Interactive Live Preview (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Single Unified White Card Form */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-6 space-y-5 rounded-2xl border border-[#E5E2EE] bg-white p-5 sm:p-6 shadow-xs"
        >
          {errorMessage && (
            <div className="rounded-xl bg-[#F45B5B] px-4 py-3 text-xs sm:text-sm font-semibold text-white flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {statusMessage && (
            <div className="rounded-xl bg-[#19B98C] px-4 py-3 text-xs sm:text-sm font-semibold text-white flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{statusMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setStatusMessage(null)}
                aria-label="Tutup notifikasi"
                className="rounded p-0.5 hover:bg-white/20 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* 1. Informasi Dasar */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-fredoka text-lg font-bold text-[#333344]">
                1. Informasi Dasar
              </h2>
              <span className="rounded-md bg-[#F4E9FA] px-2.5 py-1 text-xs font-bold text-[#A51BB4] shrink-0">
                Target: {shortLevelLabel}
              </span>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="operation-input"
                className="block text-xs font-semibold text-[#333344]"
              >
                Rumus Target <span className="text-[#F45B5B]">*</span>
              </label>
              <input
                id="operation-input"
                type="text"
                required
                value={operationExpression}
                onChange={(e) => setOperationExpression(e.target.value)}
                placeholder="Contoh: 15 + 12 = ?"
                className="w-full h-10 rounded-[10px] border border-[#E5E2EE] bg-white px-3 font-mono text-sm font-bold text-[#333344] focus:border-[#A51BB4] focus:outline-none focus:ring-2 focus:ring-[#A51BB4]/20"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="instruction-input"
                className="block text-xs font-semibold text-[#333344]"
              >
                Instruksi Soal <span className="text-[#F45B5B]">*</span>
              </label>
              <input
                id="instruction-input"
                type="text"
                required
                value={instruction}
                onChange={(e) => setInstruction(e.target.value)}
                placeholder="Susun 3 kartu menjadi soal cerita penambahan yang searah dengan rumus"
                className="w-full h-10 rounded-[10px] border border-[#E5E2EE] bg-white px-3 text-sm text-[#333344] focus:border-[#A51BB4] focus:outline-none focus:ring-2 focus:ring-[#A51BB4]/20"
              />
            </div>
          </div>

          {/* 2. Opsi Kartu Kalimat */}
          <div className="space-y-3 pt-4 border-t border-[#E5E2EE]">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-fredoka text-lg font-bold text-[#333344]">
                  2. Opsi Kartu Kalimat ({cards.length}/{MAX_CARDS})
                </h2>
                <p className="text-xs text-[#6B6780]">
                  Minimal {MIN_CARDS} dan maksimal {MAX_CARDS} kartu (3 kalimat
                  benar + {Math.max(2, cards.length - REQUIRED_SLOTS)} kartu
                  pengecoh).
                </p>
              </div>
              <button
                type="button"
                disabled={cards.length >= MAX_CARDS}
                onClick={handleAddCard}
                className="h-8 shrink-0 inline-flex items-center gap-1 rounded-lg border border-[#A51BB4] bg-white px-3 text-xs font-semibold text-[#A51BB4] hover:bg-[#F9F1FB] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Kartu</span>
              </button>
            </div>

            <div className="space-y-2">
              {cards.map((card, idx) => (
                <div key={card.id} className="flex items-center gap-2">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#F4E9FA] text-xs font-bold text-[#A51BB4]">
                    {availableCodes[idx]}
                  </span>
                  <input
                    type="text"
                    required
                    value={card.content}
                    onChange={(e) => handleCardChange(idx, e.target.value)}
                    placeholder={`Tulis kalimat cerita untuk Kartu ${availableCodes[idx]}...`}
                    className="h-9 flex-1 rounded-lg border border-[#E5E2EE] bg-white px-3 text-sm text-[#333344] focus:border-[#A51BB4] focus:outline-none focus:ring-2 focus:ring-[#A51BB4]/20"
                  />
                  <button
                    type="button"
                    disabled={cards.length <= MIN_CARDS}
                    onClick={() => handleRemoveCard(idx)}
                    aria-label={`Hapus Kartu ${availableCodes[idx]}`}
                    title={
                      cards.length <= MIN_CARDS
                        ? `Minimal ${MIN_CARDS} opsi kartu`
                        : "Hapus kartu"
                    }
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#9A96AE] hover:bg-[#FDECEC] hover:text-[#F45B5B] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Urutan Jawaban Benar (3 Slot) */}
          <div className="space-y-3 pt-4 border-t border-[#E5E2EE]">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-fredoka text-lg font-bold text-[#333344]">
                  3. Urutan Jawaban Benar ({REQUIRED_SLOTS} Slot)
                </h2>
                <p className="text-xs text-[#6B6780]">
                  Tentukan susunan 3 kartu yang diakui benar oleh sistem
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddSequence}
                className="h-8 shrink-0 inline-flex items-center gap-1 rounded-lg border border-[#A51BB4] bg-white px-3 text-xs font-semibold text-[#A51BB4] hover:bg-[#F9F1FB] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Alternatif</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {sequences.map((seq, seqIdx) => (
                <div
                  key={seqIdx}
                  className="rounded-xl border border-[#E5E2EE] bg-[#F8F6FB] p-3 flex flex-wrap items-center gap-2"
                >
                  <span className="text-xs font-semibold text-[#6B6780] mr-1">
                    Urutan {seqIdx + 1}:
                  </span>
                  {[0, 1, 2].map((slotIdx) => (
                    <div key={slotIdx} className="flex items-center gap-1.5">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[#E5E2EE] bg-white text-[11px] font-bold text-[#A51BB4]">
                        {slotIdx + 1}
                      </span>
                      <select
                        value={seq[slotIdx] ?? availableCodes[0]}
                        onChange={(e) =>
                          handleSequenceSlotChange(
                            seqIdx,
                            slotIdx,
                            e.target.value
                          )
                        }
                        aria-label={`Urutan ${seqIdx + 1} Slot ${slotIdx + 1}`}
                        className="h-8 rounded-lg border border-[#E5E2EE] bg-white px-2 text-xs font-semibold text-[#333344] focus:border-[#A51BB4] focus:outline-none"
                      >
                        {availableCodes.map((code) => {
                          const usedInOtherSlot = seq.some(
                            (selected, idx) =>
                              idx !== slotIdx && selected === code
                          );
                          return (
                            <option
                              key={code}
                              value={code}
                              disabled={usedInOtherSlot}
                            >
                              Kartu {code}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  ))}
                  {sequences.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSequence(seqIdx)}
                      className="ml-auto text-xs font-semibold text-[#F45B5B] hover:underline cursor-pointer"
                    >
                      Hapus
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 4. Petunjuk (Wajib, Maksimal 1) */}
          <div className="space-y-1.5 pt-4 border-t border-[#E5E2EE]">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="hint-textarea"
                className="font-fredoka text-lg font-bold text-[#333344]"
              >
                4. Petunjuk (Wajib){" "}
                <span className="text-[#F45B5B]">*</span>
              </label>
              <span className="text-[11px] font-semibold text-[#6B6780] tabular-nums">
                {hint.length}/300
              </span>
            </div>
            <textarea
              id="hint-textarea"
              rows={3}
              required
              minLength={5}
              maxLength={300}
              value={hint}
              onChange={(e) => setHint(e.target.value)}
              placeholder="Contoh: Perhatikan kata kunci dan tipe cerita pada kartu kalimat agar sesuai dengan rumus."
              className="w-full min-h-[88px] resize-y rounded-[10px] border border-[#E5E2EE] bg-white px-3 py-2.5 text-sm leading-relaxed text-[#333344] focus:border-[#A51BB4] focus:outline-none focus:ring-2 focus:ring-[#A51BB4]/20"
            />
            <p className="text-xs text-[#6B6780]">
              Petunjuk wajib diisi dan akan muncul jika siswa menjawab salah dan
              menekan tombol &apos;Petunjuk&apos;.
            </p>
          </div>

          {/* 5. Footer Save Bar inside Card */}
          <div className="pt-4 border-t border-[#E5E2EE] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-[#6B6780] min-w-0">
              {mode === "create" ? "Menyimpan ke: " : "Mengubah soal di: "}
              <span className="font-semibold text-[#333344]">
                {classroomName}
              </span>{" "}
              ›{" "}
              <span className="font-semibold text-[#333344]">
                {shortLevelLabel}
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting || isLevelFull}
              className="h-10 shrink-0 inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#A51BB4] px-5 text-sm font-semibold text-white hover:bg-[#8E159B] transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>
                {submitting
                  ? "Menyimpan..."
                  : isLevelFull
                  ? `Kapasitas Penuh (${MAX_QUESTIONS_PER_LEVEL}/${MAX_QUESTIONS_PER_LEVEL})`
                  : mode === "create"
                  ? `Simpan Soal ke ${shortLevelLabel}`
                  : "Simpan Perubahan"}
              </span>
            </button>
          </div>
        </form>

        {/* Right: Directly Interactive Live Preview */}
        <div className="xl:col-span-6">
          <LiveQuestionPreview
            operationExpression={operationExpression}
            instruction={instruction}
            cards={previewCards}
            acceptedSequences={sequences}
            hint={hint}
          />
        </div>
      </div>

      {/* Bottom Card: Daftar Soal di Level Ini (matching screenshot 2) */}
      <div className="rounded-2xl border border-[#E5E2EE] bg-white p-5 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-fredoka text-lg font-bold text-[#333344]">
              Daftar Soal di {shortLevelLabel} ({existingQuestions.length} /{" "}
              {MAX_QUESTIONS_PER_LEVEL} Soal)
            </h2>
            <p className="text-xs text-[#6B6780]">
              Minimal {MIN_QUESTIONS_PER_LEVEL} soal dan maksimal{" "}
              {MAX_QUESTIONS_PER_LEVEL} soal per level.
            </p>
          </div>
          {!meetsMinQuestions && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFC928] px-3 py-1 text-xs font-bold text-[#333344]">
              <AlertCircle className="h-3.5 w-3.5" />
              <span>
                Butuh {MIN_QUESTIONS_PER_LEVEL - existingQuestions.length} soal
                lagi untuk publish
              </span>
            </span>
          )}
        </div>

        {existingQuestions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E5E2EE] py-6 text-center text-xs text-[#6B6780] italic">
            Belum ada soal yang ditambahkan ke level ini. Buat soal pertama
            menggunakan form di atas atau buka contoh soal referensi!
          </div>
        ) : (
          <div className="divide-y divide-[#E5E2EE]">
            {existingQuestions.map((q, idx) => (
              <div
                key={q.levelQuestionId}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E5E2EE] bg-[#F8F6FB] text-xs font-bold text-[#333344]">
                    {idx + 1}
                  </span>
                  <span className="font-mono text-sm font-bold text-[#6827C7] tabular-nums shrink-0">
                    {q.operationExpression}
                  </span>
                  <span className="text-xs text-[#333344] truncate hidden sm:inline">
                    {q.instruction}
                  </span>
                  <span className="shrink-0 rounded bg-[#F4E9FA] px-2 py-0.5 text-[11px] font-bold text-[#A51BB4]">
                    {q.cards.length} Kartu
                  </span>
                  {!q.isDefault && (
                    <span className="hidden md:inline-flex shrink-0 rounded bg-[#6827C7] px-2 py-0.5 text-[10px] font-bold text-white">
                      Mandiri
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setModalPreviewItem({
                        id: q.questionId,
                        levelNumber: q.levelNumber,
                        operationExpression: q.operationExpression,
                        instruction: q.instruction,
                        requiredSlots: REQUIRED_SLOTS,
                        hint: q.hint,
                        isDefault: q.isDefault,
                        cards: q.cards.map((c) => ({
                          id: `${q.questionId}-${c.code}`,
                          code: c.code,
                          content: c.content,
                          position: c.position,
                        })),
                        acceptedSequences: q.acceptedSequences,
                      })
                    }
                    className="h-8 inline-flex items-center gap-1 rounded-lg border border-[#E5E2EE] bg-white px-2.5 text-xs font-semibold text-[#333344] hover:bg-[#F8F6FB] cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Preview</span>
                  </button>

                  {!q.isDefault &&
                    !(mode === "edit" && initialData?.questionId === q.questionId) && (
                      <Link
                        href={`/teacher/classrooms/${classroomId}/levels/${levelId}/questions/${q.questionId}/edit`}
                        className="h-8 inline-flex items-center gap-1 rounded-lg border border-[#6827C7]/35 bg-white px-2.5 text-xs font-semibold text-[#6827C7] hover:bg-[#F4EEFB]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </Link>
                    )}

                  <button
                    type="button"
                    disabled={deletingLqId === q.levelQuestionId}
                    onClick={() => handleDeleteExistingQuestion(q)}
                    className="h-8 inline-flex items-center gap-1 rounded-lg border border-[#F45B5B]/40 bg-white px-2.5 text-xs font-semibold text-[#F45B5B] hover:bg-[#FDECEC] disabled:opacity-50 cursor-pointer"
                    title="Hapus soal dari level ini"
                  >
                    {deletingLqId === q.levelQuestionId ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right Slide-Over Drawer: Contoh Soal Referensi */}
      {referenceDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#333344]/55"
          role="dialog"
          aria-modal="true"
          aria-label="Drawer Contoh Soal Referensi"
          onClick={() => setReferenceDrawerOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-md flex-col border-l border-[#E5E2EE] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="flex items-start justify-between gap-3 border-b border-[#E5E2EE] bg-[#F8F6FB] px-5 py-4">
              <div className="flex items-start gap-2.5">
                <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-[#A51BB4]" />
                <div>
                  <h2 className="font-fredoka text-lg font-bold text-[#333344] leading-tight">
                    Contoh Soal Referensi
                  </h2>
                  <p className="mt-0.5 text-xs text-[#6B6780]">
                    Pilih contoh soal MONSAKUN untuk dimuat ke formulir
                    pembuatan soal.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReferenceDrawerOpen(false)}
                aria-label="Tutup drawer referensi"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#6B6780] hover:bg-[#E5E2EE]/60 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Level Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[#E5E2EE] px-5 py-3">
              {[1, 2, 3, 4, 5].map((lvl) => {
                const active = drawerLevelFilter === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDrawerLevelFilter(lvl)}
                    className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#A51BB4] text-white"
                        : "bg-[#F4F2F8] text-[#6B6780] hover:text-[#333344]"
                    }`}
                  >
                    Level {lvl}
                  </button>
                );
              })}
            </div>

            {/* Level Description Banner inside Drawer */}
            <div className="border-b border-[#E5E2EE] bg-[#A51BB4] px-5 py-3 text-xs text-white">
              <p className="font-bold">Level {drawerLevelFilter}</p>
              <p className="mt-0.5 leading-relaxed text-white/95">
                {LEVEL_DESCRIPTIONS[drawerLevelFilter]}
              </p>
            </div>

            {/* Reference Cards List */}
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {drawerReferenceQuestions.length === 0 ? (
                <p className="py-8 text-center text-xs italic text-[#6B6780]">
                  Belum ada soal referensi untuk Level {drawerLevelFilter}.
                </p>
              ) : (
                drawerReferenceQuestions.map((refQ) => (
                  <div
                    key={refQ.id}
                    className="space-y-2.5 rounded-xl border border-[#E5E2EE] bg-white p-4 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-[#F4E9FA] px-2.5 py-0.5 font-mono text-sm font-bold text-[#6827C7] tabular-nums">
                        {refQ.operationExpression}
                      </span>
                      <span className="rounded bg-[#F4F2F8] px-2 py-0.5 text-[11px] font-semibold text-[#6B6780]">
                        Level {refQ.levelNumber} • {refQ.cards.length} Kartu
                      </span>
                    </div>

                    <p className="text-xs font-medium text-[#333344]">
                      {refQ.instruction}
                    </p>

                    <div className="space-y-1 pt-1">
                      {refQ.cards.map((c) => (
                        <div
                          key={c.code}
                          className="flex items-start gap-1.5 text-[11px] text-[#6B6780]"
                        >
                          <span className="shrink-0 font-bold text-[#A51BB4]">
                            {c.code}.
                          </span>
                          <span>{c.content}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-[#E5E2EE] pt-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setModalPreviewItem({
                            id: refQ.id,
                            levelNumber: refQ.levelNumber,
                            operationExpression: refQ.operationExpression,
                            instruction: refQ.instruction,
                            requiredSlots: REQUIRED_SLOTS,
                            hint: refQ.hint,
                            isDefault: true,
                            cards: refQ.cards.map((c) => ({
                              id: `${refQ.id}-${c.code}`,
                              code: c.code,
                              content: c.content,
                              position: c.position,
                            })),
                            acceptedSequences: refQ.acceptedSequences,
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B6780] hover:text-[#333344] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Preview</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => applyReferenceTemplate(refQ)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#A51BB4] px-3 text-xs font-semibold text-white hover:bg-[#8E159B] transition-colors cursor-pointer"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Gunakan Contoh Ini</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal (used by bottom list & reference drawer) */}
      <QuestionPreviewModal
        question={modalPreviewItem}
        onClose={() => setModalPreviewItem(null)}
      />
    </div>
  );
}
