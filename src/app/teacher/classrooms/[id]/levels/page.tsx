import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { TeacherSidebarLayout } from "@/components/teacher/teacher-sidebar-layout";
import { TeacherPageSkeleton } from "@/components/teacher/teacher-skeleton";
import { ClassroomDetailHeader } from "@/components/classroom/classroom-detail-header";
import {
  LevelList,
  type ClassroomLevelItem,
} from "@/components/classroom/level-list";

async function ClassroomLevelsContent({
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

  const [{ data: levels }, { data: templates }] = await Promise.all([
    supabase
      .from("levels")
      .select(
        `
        id,
        level_number,
        title,
        description,
        position,
        status,
        level_questions ( id )
      `
      )
      .eq("classroom_id", id)
      .order("position", { ascending: true }),
    supabase
      .from("level_templates")
      .select("level_number, title, description")
      .order("level_number", { ascending: true }),
  ]);

  const rawLevels = levels || [];
  const lqToLevelMap = new Map<string, string>();
  const allLqIds: string[] = [];

  for (const lvl of rawLevels) {
    const lqs = Array.isArray(lvl.level_questions) ? lvl.level_questions : [];
    for (const lq of lqs) {
      lqToLevelMap.set(lq.id, lvl.id);
      allLqIds.push(lq.id);
    }
  }

  const attemptCountByLevel = new Map<string, number>();
  if (allLqIds.length > 0) {
    const admin = createAdminClient();
    const { data: attemptRows } = await admin
      .from("attempts")
      .select("level_question_id")
      .in("level_question_id", allLqIds);

    for (const row of attemptRows || []) {
      const levelId = lqToLevelMap.get(row.level_question_id);
      if (levelId) {
        attemptCountByLevel.set(
          levelId,
          (attemptCountByLevel.get(levelId) || 0) + 1
        );
      }
    }
  }

  const formattedLevels: ClassroomLevelItem[] = rawLevels.map((lvl) => ({
    id: lvl.id,
    levelNumber: lvl.level_number,
    title: lvl.title,
    description: lvl.description,
    position: lvl.position,
    status: lvl.status,
    questionCount: Array.isArray(lvl.level_questions)
      ? lvl.level_questions.length
      : 0,
    attemptCount: attemptCountByLevel.get(lvl.id) || 0,
  }));

  return (
    <TeacherSidebarLayout
      teacherName={fullName}
      breadcrumbs={[
        { label: "Kelas", href: "/teacher/classrooms" },
        { label: classroom.name, href: `/teacher/classrooms/${classroom.id}` },
        { label: "Level & Soal" },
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

        <LevelList
          classroomId={classroom.id}
          classroomName={classroom.name}
          levels={formattedLevels}
          templates={templates || []}
        />
      </div>
    </TeacherSidebarLayout>
  );
}

export default function ClassroomLevelsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<TeacherPageSkeleton variant="detail" />}>
      <ClassroomLevelsContent params={params} />
    </Suspense>
  );
}
