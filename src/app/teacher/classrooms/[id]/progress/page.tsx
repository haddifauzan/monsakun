import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";
import { getTeacherClassroomProgress } from "@/lib/progress-leaderboard";
import { TeacherSidebarLayout } from "@/components/teacher/teacher-sidebar-layout";
import { TeacherPageSkeleton } from "@/components/teacher/teacher-skeleton";
import { ClassroomDetailHeader } from "@/components/classroom/classroom-detail-header";
import { StudentProgressMatrix } from "@/components/classroom/student-progress-matrix";

async function ClassroomProgressContent({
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
    .select("id, name, description, code, status")
    .eq("id", id)
    .eq("teacher_id", user.id)
    .maybeSingle();

  if (!classroom) {
    notFound();
  }

  const progress = await getTeacherClassroomProgress(classroom.id);

  return (
    <TeacherSidebarLayout
      teacherName={fullName}
      breadcrumbs={[
        { label: "Kelas", href: "/teacher/classrooms" },
        { label: classroom.name, href: `/teacher/classrooms/${classroom.id}` },
        { label: "Progres" },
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

        <StudentProgressMatrix
          classroomCode={classroom.code}
          levels={progress.levels}
          students={progress.students}
        />
      </div>
    </TeacherSidebarLayout>
  );
}

export default function ClassroomProgressPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<TeacherPageSkeleton variant="students" />}>
      <ClassroomProgressContent params={params} />
    </Suspense>
  );
}
