import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";
import { TeacherSidebarLayout } from "@/components/teacher/teacher-sidebar-layout";
import { TeacherPageSkeleton } from "@/components/teacher/teacher-skeleton";
import { CreateClassroomModal } from "@/components/classroom/create-classroom-modal";
import { CopyCodePill } from "@/components/classroom/copy-code-pill";

async function ClassroomsContent() {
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
      created_at,
      students ( id ),
      levels ( id, status )
    `
    )
    .eq("teacher_id", user.id)
    .order("created_at", { ascending: false });

  const rows = (classrooms || []).map((cls) => {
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

  return (
    <TeacherSidebarLayout
      teacherName={fullName}
      breadcrumbs={[{ label: "Kelas" }]}
    >
      <div className="space-y-6">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-sans text-2xl sm:text-3xl font-bold text-[#333344]">
              Manajemen Kelas
            </h1>
            <p className="mt-1 text-sm text-[#777788]">
              Buat kelas baru, bagikan kode kelas, lalu pilih atau tambahkan
              level untuk membuat soal.
            </p>
          </div>

          <CreateClassroomModal />
        </div>

        {/* Classrooms Table */}
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
          {rows.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm text-[#777788]">
                Belum ada kelas yang dibuat. Klik tombol{" "}
                <strong>Buat Kelas Baru</strong> untuk memulai!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-[#777788]">
                    <th className="py-3.5 px-5">Nama Kelas</th>
                    <th className="py-3.5 px-5">Kode Kelas</th>
                    <th className="py-3.5 px-5">Siswa</th>
                    <th className="py-3.5 px-5">Level (Aktif/Total)</th>
                    <th className="py-3.5 px-5">Status</th>
                    <th className="py-3.5 px-5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {rows.map((cls) => (
                    <tr key={cls.id} className="hover:bg-slate-50/70">
                      <td className="py-4 px-5 max-w-xs">
                        <p className="font-bold text-[#333344]">{cls.name}</p>
                        <p className="text-xs text-[#777788] truncate mt-0.5">
                          {cls.description || "—"}
                        </p>
                      </td>
                      <td className="py-4 px-5">
                        <CopyCodePill code={cls.code} />
                      </td>
                      <td className="py-4 px-5 font-medium text-[#333344]">
                        {cls.studentCount}
                      </td>
                      <td className="py-4 px-5 font-medium text-[#333344]">
                        {cls.publishedLevels}/{cls.totalLevels}
                      </td>
                      <td className="py-4 px-5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            cls.status === "active"
                              ? "bg-[#D5F4EA] text-[#0E7A5C]"
                              : "bg-slate-100 text-[#777788]"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              cls.status === "active"
                                ? "bg-[#19B98C]"
                                : "bg-[#777788]"
                            }`}
                          />
                          {cls.status === "active" ? "Aktif" : "Arsip"}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-right">
                        <Link
                          href={`/teacher/classrooms/${cls.id}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#A51BB4]/40 bg-white hover:bg-[#F3D9F6]/30 px-3.5 py-1.5 text-xs font-semibold text-[#A51BB4] transition-colors"
                        >
                          <span>Detail &amp; Level</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </TeacherSidebarLayout>
  );
}

export default function TeacherClassroomsPage() {
  return (
    <Suspense fallback={<TeacherPageSkeleton variant="classrooms" />}>
      <ClassroomsContent />
    </Suspense>
  );
}
