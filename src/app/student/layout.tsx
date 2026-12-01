import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getStudentSession } from "@/lib/student-session";
import { createAdminClient } from "@/lib/supabase/admin";
import { StudentShellLayout } from "@/components/student/student-shell-layout";
import { StarSticker } from "@/components/common/kawaii-stickers";

async function AuthenticatedStudentShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getStudentSession();
  if (!session) {
    redirect("/join");
  }

  const admin = createAdminClient();
  const { data: progressRows } = await admin
    .from("question_progress")
    .select("best_score, is_completed")
    .eq("student_id", session.id);

  const totalScore = (progressRows || []).reduce(
    (sum, row) => sum + (row.best_score || 0),
    0
  );
  const completedQuestions = (progressRows || []).filter(
    (row) => row.is_completed
  ).length;

  const joinedDate = new Date(session.createdAt).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <StudentShellLayout
      studentName={session.name}
      classroomName={session.classroomName}
      joinedDate={joinedDate}
      totalScore={totalScore}
      completedQuestions={completedQuestions}
    >
      {children}
    </StudentShellLayout>
  );
}

function StudentShellFallback() {
  return (
    <div className="min-h-screen student-shell-bg flex flex-col items-center justify-center gap-3 text-white font-sans">
      <StarSticker className="w-14 h-14 animate-bounce" />
      <p className="text-lg font-bold tracking-wide">Memuat ruang belajar...</p>
    </div>
  );
}

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<StudentShellFallback />}>
      <AuthenticatedStudentShell>{children}</AuthenticatedStudentShell>
    </Suspense>
  );
}
