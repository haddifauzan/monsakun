import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";
import { getClassroomLeaderboard } from "@/lib/progress-leaderboard";
import { TeacherSidebarLayout } from "@/components/teacher/teacher-sidebar-layout";
import { TeacherPageSkeleton } from "@/components/teacher/teacher-skeleton";
import { ClassroomDetailHeader } from "@/components/classroom/classroom-detail-header";
import { LeaderboardTable } from "@/components/classroom/leaderboard-table";

async function ClassroomLeaderboardContent({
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

  const entries = await getClassroomLeaderboard(classroom.id);

  return (
    <TeacherSidebarLayout
      teacherName={fullName}
      breadcrumbs={[
        { label: "Kelas", href: "/teacher/classrooms" },
        { label: classroom.name, href: `/teacher/classrooms/${classroom.id}` },
        { label: "Papan Skor" },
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

        <LeaderboardTable classroomCode={classroom.code} entries={entries} />
      </div>
    </TeacherSidebarLayout>
  );
}

export default function ClassroomLeaderboardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<TeacherPageSkeleton variant="students" />}>
      <ClassroomLeaderboardContent params={params} />
    </Suspense>
  );
}
