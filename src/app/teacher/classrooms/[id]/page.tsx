import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";
import { TeacherSidebarLayout } from "@/components/teacher/teacher-sidebar-layout";
import { TeacherPageSkeleton } from "@/components/teacher/teacher-skeleton";
import { ClassroomDetailHeader } from "@/components/classroom/classroom-detail-header";

async function ClassroomDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const auth = await getAuthenticatedTeacher();
  if (!auth) {
    redirect("/login");
  }

  const { supabase, user, fullName } = auth;

  const { data: classroom } = await supabase
    .from("classrooms")
    .select(
      `
      id,
      name,
      description,
      code,
      status,
      students ( id ),
      levels (
        id,
        level_number,
        title,
        status,
        position,
        level_questions ( id )
      )
    `
    )
    .eq("id", id)
    .eq("teacher_id", user.id)
    .maybeSingle();

  if (!classroom) {
    notFound();
  }

  const studentCount = Array.isArray(classroom.students)
    ? classroom.students.length
    : 0;
  const levels = (Array.isArray(classroom.levels) ? classroom.levels : []).sort(
    (a, b) => a.position - b.position
  );
  const publishedLevels = levels.filter((l) => l.status === "published").length;
  const totalQuestions = levels.reduce(
    (sum, l) =>
      sum + (Array.isArray(l.level_questions) ? l.level_questions.length : 0),
    0
  );

  return (
    <TeacherSidebarLayout
      teacherName={fullName}
      breadcrumbs={[
        { label: "Kelas", href: "/teacher/classrooms" },
        { label: classroom.name },
      ]}
    >
      <div className="space-y-6">
        <ClassroomDetailHeader
          classroom={{
            id: classroom.id,
            name: classroom.name,
            description: classroom.description || "",
            code: classroom.code,
            status: classroom.status,
          }}
        />

        {/* 3 Summary Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-[#777788]">
              Total Siswa Terdaftar
            </p>
            <p className="mt-1.5 text-2xl font-bold text-[#333344]">
              {studentCount}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-[#777788]">
              Level Dipublikasikan
            </p>
            <p className="mt-1.5 text-2xl font-bold text-[#333344]">
              {publishedLevels} / {levels.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-[#777788]">
              Total Soal Terpasang
            </p>
            <p className="mt-1.5 text-2xl font-bold text-[#333344]">
              {totalQuestions}
            </p>
          </div>
        </div>

        {/* Daftar Level di Kelas Ini */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-lg font-bold text-[#333344]">
              Daftar Level di Kelas Ini
            </h2>
            <Link
              href={`/teacher/classrooms/${classroom.id}/levels`}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#A51BB4] hover:underline"
            >
              <span>Kelola Level &amp; Soal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {levels.length === 0 ? (
            <p className="text-sm text-[#777788] py-4">
              Belum ada level di kelas ini. Pengelolaan level &amp; soal (Level
              1–5) akan tersedia setelah fitur{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                F04 — Level Management
              </code>{" "}
              digabungkan.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {levels.map((lvl) => {
                const qCount = Array.isArray(lvl.level_questions)
                  ? lvl.level_questions.length
                  : 0;
                return (
                  <div
                    key={lvl.id}
                    className="py-3.5 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#333344]">
                        Level {lvl.level_number}
                      </p>
                      <p className="text-xs text-[#777788] mt-0.5">
                        {qCount} soal terpasang (min. 3, maks. 10)
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        lvl.status === "published"
                          ? "bg-[#D5F4EA] text-[#0E7A5C]"
                          : "bg-slate-100 text-[#777788]"
                      }`}
                    >
                      {lvl.status === "published" ? "✓ Published" : "Draft"}
                    </span>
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

export default function ClassroomDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<TeacherPageSkeleton variant="detail" />}>
      <ClassroomDetailContent params={params} />
    </Suspense>
  );
}
