import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Lightbulb,
} from "lucide-react";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { TeacherSidebarLayout } from "@/components/teacher/teacher-sidebar-layout";
import { TeacherPageSkeleton } from "@/components/teacher/teacher-skeleton";
import { LevelReasoningBanner } from "@/components/classroom/level-reasoning-banner";
import { PublishLevelButton } from "@/components/classroom/publish-level-button";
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
            operation_expression,
            instruction,
            is_default,
            hint,
            question_cards ( id )
          )
        `
        )
        .eq("level_id", levelId)
        .order("position", { ascending: true }),
    ]);

  if (!level) {
    notFound();
  }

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

  const maxPosition = (siblingLevels || []).reduce(
    (max, item) => (item.position > max ? item.position : max),
    0
  );
  const isLastLevel = level.position === maxPosition;
  const questionCount = lqRows.length;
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

        {/* Questions List Section */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-sans text-lg font-bold text-[#333344]">
                Daftar Soal di Level {level.level_number}
              </h2>
              <p className="text-xs text-[#777788]">
                Urutan soal yang akan dikerjakan siswa secara sekuensial dari
                nomor 1 sampai {Math.max(questionCount, MIN_QUESTIONS_PER_LEVEL)}.
              </p>
            </div>
          </div>

          {lqRows.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-slate-200 bg-[#F7F5FC]/50 p-8 text-center space-y-2.5">
              <BookOpen className="w-9 h-9 text-[#777788] mx-auto opacity-60" />
              <h3 className="font-sans text-base font-bold text-[#333344]">
                Belum ada soal di Level {level.level_number}
              </h3>
              <p className="text-xs text-[#777788] max-w-md mx-auto leading-relaxed">
                Tambahkan minimal {MIN_QUESTIONS_PER_LEVEL} soal (maksimal{" "}
                {MAX_QUESTIONS_PER_LEVEL} soal) dari Bank Soal bawaan maupun
                soal mandiri agar level ini dapat dipublikasikan ke siswa.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {lqRows.map((row, idx) => {
                const q = Array.isArray(row.questions)
                  ? row.questions[0]
                  : row.questions;
                const cardCount = Array.isArray(q?.question_cards)
                  ? q.question_cards.length
                  : 0;

                return (
                  <div
                    key={row.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F7F5FC]/70 border border-slate-200/70"
                  >
                    <div className="flex items-start sm:items-center gap-3 min-w-0">
                      <span className="w-7 h-7 rounded-lg bg-white border border-slate-200 font-mono text-xs font-bold text-[#6827C7] flex items-center justify-center shrink-0">
                        {row.position || idx + 1}
                      </span>

                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono font-bold text-sm text-[#6827C7]">
                            {q?.operation_expression || "—"}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              q?.is_default
                                ? "bg-[#DCEBFC] text-[#2264B5]"
                                : "bg-[#E9DEFA] text-[#6827C7]"
                            }`}
                          >
                            {q?.is_default ? "Soal Bawaan" : "Soal Mandiri"}
                          </span>
                        </div>
                        <p className="text-xs text-[#333344] line-clamp-2">
                          {q?.instruction || "Tidak ada instruksi."}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-semibold text-[#333344]">
                        {cardCount} Opsi Kartu
                      </span>
                      {q?.hint && (
                        <span
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF3CC] text-[#9A7000] text-[11px] font-semibold"
                          title={q.hint}
                        >
                          <Lightbulb className="w-3 h-3" />
                          <span>Hint</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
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
