import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { TeacherSidebarLayout } from "@/components/teacher/teacher-sidebar-layout";
import { TeacherPageSkeleton } from "@/components/teacher/teacher-skeleton";
import { ClassroomDetailHeader } from "@/components/classroom/classroom-detail-header";
import {
  StudentTable,
  type StudentRowItem,
} from "@/components/classroom/student-table";

async function ClassroomStudentsContent({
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

  const admin = createAdminClient();
  const { data: students } = await admin
    .from("students")
    .select(
      `
      id,
      name,
      created_at,
      last_active_at,
      question_progress (
        best_score,
        is_completed
      )
    `
    )
    .eq("classroom_id", id)
    .order("created_at", { ascending: false });

  const formattedStudents: StudentRowItem[] = (students || []).map((s) => {
    const progressRows = Array.isArray(s.question_progress)
      ? s.question_progress
      : [];
    return {
      id: s.id,
      name: s.name,
      createdAt: s.created_at,
      lastActiveAt: s.last_active_at,
      totalScore: progressRows.reduce(
        (sum, row) => sum + (row.best_score || 0),
        0
      ),
      completedQuestions: progressRows.filter((row) => row.is_completed).length,
    };
  });

  return (
    <TeacherSidebarLayout
      teacherName={fullName}
      breadcrumbs={[
        { label: "Kelas", href: "/teacher/classrooms" },
        { label: classroom.name, href: `/teacher/classrooms/${classroom.id}` },
        { label: "Siswa" },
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

        <StudentTable
          classroomId={classroom.id}
          classroomCode={classroom.code}
          initialStudents={formattedStudents}
        />
      </div>
    </TeacherSidebarLayout>
  );
}

export default function ClassroomStudentsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<TeacherPageSkeleton variant="students" />}>
      <ClassroomStudentsContent params={params} />
    </Suspense>
  );
}
