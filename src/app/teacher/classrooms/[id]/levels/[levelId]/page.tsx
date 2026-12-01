import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2, Plus } from "lucide-react";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { TeacherSidebarLayout } from "@/components/teacher/teacher-sidebar-layout";
import { TeacherPageSkeleton } from "@/components/teacher/teacher-skeleton";
import { LevelReasoningBanner } from "@/components/classroom/level-reasoning-banner";
import { PublishLevelButton } from "@/components/classroom/publish-level-button";
import { DefaultQuestionPickerDrawer } from "@/components/questions/default-question-picker-drawer";
import {
  SortableLevelQuestionList,
  type AttachedLevelQuestionItem,
} from "@/components/questions/sortable-level-question-list";
import type { PreviewQuestionItem } from "@/components/questions/question-preview-dialog";
import {
  MAX_QUESTIONS_PER_LEVEL,
  MIN_QUESTIONS_PER_LEVEL,
  REQUIRED_SLOTS,
} from "@/lib/validations/level";

async function LevelDetailContent({
  params,
}: {
  params: Promise<{ id: string; levelId: string }>;
}) {
  const { id, levelId } = await params;
  const auth = await getAuthenticatedTeacher();
  if (!auth) {
    redirect("/login");
  }

  const { supabase, user, fullName } = auth;

  const { data: classroom } = await supabase
    .from("classrooms")
    .select("id, name, code, status")
    .eq("id", id)
    .eq("teacher_id", user.id)
    .maybeSingle();

  if (!classroom) {
    notFound();
  }

  const [{ data: level }, { data: siblingLevels }, { data: levelQuestions }] =
    await Promise.all([
      supabase
        .from("levels")
        .select(
          "id, classroom_id, level_number, title, description, position, status, created_at, updated_at"
        )
        .eq("id", levelId)
        .eq("classroom_id", id)
        .maybeSingle(),
      supabase.from("levels").select("id, position").eq("classroom_id", id),
      supabase
        .from("level_questions")
        .select(
          `
          id,
          position,
          question_id,
          questions (
            id,
            level_number,
            operation_expression,
            instruction,
            required_slots,
            is_default,
            hint,
            question_cards (
              id,
              code,
              content,
              position
            ),
            question_answer_sequences (
              id,
              signature,
              position
            )
          )
        `
        )
        .eq("level_id", levelId)
        .order("position", { ascending: true }),
    ]);

  if (!level) {
    notFound();
  }

  const { data: rawDefaultQuestions } = await supabase
    .from("questions")
    .select(
      `
      id,
      level_number,
      operation_expression,
      instruction,
      required_slots,
      hint,
      is_default,
      question_cards (
        id,
        code,
        content,
        position
      ),
      question_answer_sequences (
        id,
        signature,
        position
      )
    `
    )
    .eq("is_default", true)
    .eq("level_number", level.level_number)
    .order("id", { ascending: true });

  const lqRows = levelQuestions || [];
  const lqIds = lqRows.map((row) => row.id);
  let attemptCount = 0;

  if (lqIds.length > 0) {
    const admin = createAdminClient();
    const { count } = await admin
      .from("attempts")
      .select("id", { count: "exact", head: true })
      .in("level_question_id", lqIds);
    attemptCount = count || 0;
  }

  const attachedItems: AttachedLevelQuestionItem[] = lqRows.map((row) => {
    const q = Array.isArray(row.questions) ? row.questions[0] : row.questions;
    const rawCards = (
      Array.isArray(q?.question_cards) ? q.question_cards : []
    ) as Array<{ id: string; code: string; content: string; position: number }>;
    const cards = [...rawCards].sort((a, b) => a.position - b.position);

    const rawSequences = (
      Array.isArray(q?.question_answer_sequences)
        ? q.question_answer_sequences
        : []
    ) as Array<{ id: string; signature: string; position: number }>;
    const sequences = [...rawSequences].sort((a, b) => a.position - b.position);

    return {
      levelQuestionId: row.id,
      position: row.position,
      question: {
        id: q?.id || row.question_id,
        levelNumber: q?.level_number || level.level_number,
        operationExpression: q?.operation_expression || "—",
        instruction: q?.instruction || "Tidak ada instruksi.",
        requiredSlots: q?.required_slots || REQUIRED_SLOTS,
        hint: q?.hint || null,
        isDefault: Boolean(q?.is_default),
        cards,
        acceptedSequences: sequences.map((s) => s.signature),
      },
    };
  });

  const defaultQuestions: PreviewQuestionItem[] = (
    rawDefaultQuestions || []
  ).map((q) => {
    const cards = (Array.isArray(q.question_cards) ? q.question_cards : []).sort(
      (a, b) => a.position - b.position
    );
    const sequences = (
      Array.isArray(q.question_answer_sequences)
        ? q.question_answer_sequences
        : []
    ).sort((a, b) => a.position - b.position);

    return {
      id: q.id,
      levelNumber: q.level_number,
      operationExpression: q.operation_expression,
      instruction: q.instruction,
      requiredSlots: q.required_slots,
      hint: q.hint,
      isDefault: q.is_default,
      cards,
      acceptedSequences: sequences.map((s) => s.signature),
    };
  });

  const maxPosition = (siblingLevels || []).reduce(
    (max, item) => (item.position > max ? item.position : max),
    0
  );
  const isLastLevel = level.position === maxPosition;
  const questionCount = attachedItems.length;
  const meetsMin = questionCount >= MIN_QUESTIONS_PER_LEVEL;
  const isFull = questionCount >= MAX_QUESTIONS_PER_LEVEL;
  const progressPercent = Math.min(
    100,
    (questionCount / MAX_QUESTIONS_PER_LEVEL) * 100
  );

  return (
    <TeacherSidebarLayout
      teacherName={fullName}
      breadcrumbs={[
        { label: "Kelas", href: "/teacher/classrooms" },
        { label: classroom.name, href: `/teacher/classrooms/${classroom.id}` },
        {
          label: "Level & Soal",
          href: `/teacher/classrooms/${classroom.id}/levels`,
        },
        { label: `Level ${level.level_number}` },
      ]}
    >
      <div className="space-y-6">
        {/* Top Back Link & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Link
            href={`/teacher/classrooms/${classroom.id}/levels`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#777788] hover:text-[#333344] transition-colors w-fit"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Level</span>
          </Link>

          <PublishLevelButton
            levelId={level.id}
            levelTitle={level.title}
            classroomId={classroom.id}
            status={level.status}
            questionCount={questionCount}
            isLastLevel={isLastLevel}
            attemptCount={attemptCount}
            showArchiveAndDelete
            redirectAfterDelete
          />
        </div>

        {/* Reasoning Type Banner */}
        <LevelReasoningBanner
          levelNumber={level.level_number}
          title={level.title}
          description={level.description}
          status={level.status}
        />

        {/* 3 Summary Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs space-y-2">
            <p className="text-xs font-medium text-[#777788]">
              Kuota Soal Terpasang
            </p>
            <div className="flex items-baseline justify-between">
              <p className="font-mono text-2xl font-bold text-[#333344]">
                {questionCount}{" "}
                <span className="text-sm font-medium text-[#777788]">
                  / {MAX_QUESTIONS_PER_LEVEL}
                </span>
              </p>
              <span className="text-xs font-semibold text-[#777788]">
                Min. {MIN_QUESTIONS_PER_LEVEL} soal
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  isFull
                    ? "bg-[#F45B5B]"
                    : !meetsMin
                      ? "bg-[#FFC928]"
                      : "bg-[#19B98C]"
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-[#777788]">
              Kesiapan Publikasi
            </p>
            <div className="mt-2 flex items-center gap-2">
              {meetsMin ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-[#19B98C] shrink-0" />
                  <p className="text-sm font-bold text-[#0E7A5C]">
                    Siap Dipublikasikan
                  </p>
                </>
              ) : (
                <>
                  <AlertCircle className="w-5 h-5 text-[#D9A400] shrink-0" />
                  <p className="text-sm font-bold text-[#9A7000]">
                    Butuh {MIN_QUESTIONS_PER_LEVEL - questionCount} soal lagi
                  </p>
                </>
              )}
            </div>
            <p className="mt-1 text-xs text-[#777788]">
              Wajib {MIN_QUESTIONS_PER_LEVEL}–{MAX_QUESTIONS_PER_LEVEL} soal
              valid ({REQUIRED_SLOTS} slot kartu).
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-[#777788]">
              Riwayat Percobaan Siswa
            </p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-[#333344]">
              {attemptCount}
            </p>
            <p className="mt-1 text-xs text-[#777788]">
              {attemptCount > 0
                ? "Level terkunci dari hapus permanen (gunakan Arsipkan)."
                : isLastLevel
                  ? "Aman dihapus permanen jika diperlukan."
                  : "Hanya level terakhir yang bisa dihapus permanen."}
            </p>
          </div>
        </div>

        {/* Questions List Section (F05: Default Picker + Sortable List) */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-sans text-lg font-bold text-[#333344]">
                Daftar Soal di Level {level.level_number}
              </h2>
              <p className="text-xs text-[#777788]">
                Urutan soal yang akan dikerjakan siswa secara berurutan (maksimal{" "}
                {MAX_QUESTIONS_PER_LEVEL} soal).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <DefaultQuestionPickerDrawer
                levelId={level.id}
                levelNumber={level.level_number}
                currentQuestionCount={questionCount}
                attachedQuestionIds={attachedItems.map((i) => i.question.id)}
                defaultQuestions={defaultQuestions}
              />

              {!isFull && (
                <Link
                  href={`/teacher/classrooms/${classroom.id}/levels/${level.id}/questions/new`}
                  className="h-9 px-4 rounded-xl bg-[#6827C7] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#521BA3] transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Buat Soal Mandiri</span>
                </Link>
              )}
            </div>
          </div>

          <SortableLevelQuestionList
            classroomId={classroom.id}
            levelId={level.id}
            levelNumber={level.level_number}
            initialItems={attachedItems}
          />
        </div>
      </div>
    </TeacherSidebarLayout>
  );
}

export default function LevelDetailPage({
  params,
}: {
  params: Promise<{ id: string; levelId: string }>;
}) {
  return (
    <Suspense fallback={<TeacherPageSkeleton variant="detail" />}>
      <LevelDetailContent params={params} />
    </Suspense>
  );
}
