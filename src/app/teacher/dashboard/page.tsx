import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, FileText, Layers, Plus, School, Users } from "lucide-react";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";
import { TeacherSidebarLayout } from "@/components/teacher/teacher-sidebar-layout";
import { TeacherPageSkeleton } from "@/components/teacher/teacher-skeleton";
import {
  ClassroomCard,
  type ClassroomSummaryItem,
} from "@/components/classroom/classroom-card";

async function TeacherDashboardContent() {
  const auth = await getAuthenticatedTeacher();
  if (!auth) {
    redirect("/login");
  }

  const { supabase, user, fullName } = auth;

  const { data: classrooms } = await supabase
    .from("classrooms")
    .select(
      `
      id,
      name,
      description,
      code,
      status,
      students ( id ),
      levels ( id, status )
    `
    )
    .eq("teacher_id", user.id)
    .order("created_at", { ascending: false });

  const { count: customQuestionsCount } = await supabase
    .from("questions")
    .select("id", { count: "exact", head: true })
    .eq("teacher_id", user.id)
    .eq("is_default", false);

  const items: ClassroomSummaryItem[] = (classrooms || []).map((cls) => {
    const studentCount = Array.isArray(cls.students) ? cls.students.length : 0;
    const levelRows = Array.isArray(cls.levels) ? cls.levels : [];
    return {
      id: cls.id,
      name: cls.name,
      description: cls.description || "",
      code: cls.code,
      status: cls.status,
      studentCount,
      totalLevels: levelRows.length,
      publishedLevels: levelRows.filter((l) => l.status === "published").length,
    };
  });

  const totalClassrooms = items.length;
  const activeStudents = items.reduce((s, c) => s + c.studentCount, 0);
  const publishedLevels = items.reduce((s, c) => s + c.publishedLevels, 0);
  const customQuestions = customQuestionsCount || 0;

  return (
    <TeacherSidebarLayout
      teacherName={fullName}
      breadcrumbs={[{ label: "Dashboard" }]}
    >
      <div className="space-y-7">
        {/* Title Row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-sans text-2xl sm:text-3xl font-bold text-[#333344]">
              Dashboard Guru
            </h1>
            <p className="mt-1 text-sm text-[#777788]">
              Ringkasan kelas, siswa, dan materi MONSAKUN milikmu.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/teacher/questions"
              className="inline-flex items-center gap-2 rounded-xl border border-[#A51BB4]/40 bg-white hover:bg-[#F3D9F6]/30 px-4 py-2.5 text-sm font-semibold text-[#A51BB4] transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              <span>Lihat Bank Soal</span>
            </Link>

            <Link
              href="/teacher/classrooms"
              className="inline-flex items-center gap-2 rounded-xl bg-[#A51BB4] hover:bg-[#8E159B] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Kelola Kelas</span>
            </Link>
          </div>
        </div>

        {/* 4 Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 flex items-center gap-4 shadow-xs">
            <div className="w-11 h-11 rounded-xl bg-[#F3D9F6]/70 text-[#A51BB4] flex items-center justify-center shrink-0">
              <School className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#777788]">Total Kelas</p>
              <p className="text-2xl font-bold text-[#333344] mt-0.5">
                {totalClassrooms}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 flex items-center gap-4 shadow-xs">
            <div className="w-11 h-11 rounded-xl bg-[#DCEBFC] text-[#438FE8] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#777788]">Siswa Aktif</p>
              <p className="text-2xl font-bold text-[#333344] mt-0.5">
                {activeStudents}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 flex items-center gap-4 shadow-xs">
            <div className="w-11 h-11 rounded-xl bg-[#D5F4EA] text-[#19B98C] flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#777788]">
                Level Dipublikasikan
              </p>
              <p className="text-2xl font-bold text-[#333344] mt-0.5">
                {publishedLevels}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 flex items-center gap-4 shadow-xs">
            <div className="w-11 h-11 rounded-xl bg-[#FFF3CC] text-[#D9A400] flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#777788]">Soal Mandiri</p>
              <p className="text-2xl font-bold text-[#333344] mt-0.5">
                {customQuestions}
              </p>
            </div>
          </div>
        </div>

        {/* Kelas Saya */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-lg font-bold text-[#333344]">
              Kelas Saya
            </h2>
            <Link
              href="/teacher/classrooms"
              className="text-sm font-semibold text-[#A51BB4] hover:underline"
            >
              Lihat semua kelas
            </Link>
          </div>

          {items.length === 0 ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center space-y-3">
              <p className="text-sm text-[#777788]">
                Kamu belum memiliki kelas. Buat kelas pertamamu sekarang!
              </p>
              <Link
                href="/teacher/classrooms"
                className="inline-flex items-center gap-2 rounded-xl bg-[#A51BB4] hover:bg-[#8E159B] px-4 py-2.5 text-sm font-semibold text-white"
              >
                <Plus className="w-4 h-4" />
                <span>Buat Kelas Pertama</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {items.slice(0, 4).map((cls) => (
                <ClassroomCard key={cls.id} classroom={cls} />
              ))}
            </div>
          )}
        </section>
      </div>
    </TeacherSidebarLayout>
  );
}

export default function TeacherDashboardPage() {
  return (
    <Suspense fallback={<TeacherPageSkeleton variant="dashboard" />}>
      <TeacherDashboardContent />
    </Suspense>
  );
}
