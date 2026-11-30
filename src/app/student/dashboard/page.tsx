import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getStudentSession } from "@/lib/student-session";
import { createAdminClient } from "@/lib/supabase/admin";
import { StarSticker } from "@/components/common/kawaii-stickers";
import { StudentProfileModal } from "@/components/student/student-profile-modal";

async function StudentDashboardContent() {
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
    <div className="min-h-screen bg-[#9B17AC] text-white">
      <header className="w-full max-w-5xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between">
        <div className="inline-flex items-center gap-2.5">
          <StarSticker className="w-8 h-8" />
          <span className="font-bold text-2xl tracking-wide text-white">
            MONSAKUN
          </span>
        </div>

        <StudentProfileModal
          name={session.name}
          classroomName={session.classroomName}
          joinedDate={joinedDate}
          totalScore={totalScore}
          completedQuestions={completedQuestions}
        />
      </header>

      <main className="max-w-5xl mx-auto px-5 sm:px-8 py-6" />
    </div>
  );
}

export default function StudentDashboardPlaceholderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#9B17AC] flex items-center justify-center text-white font-semibold">
          Memuat...
        </div>
      }
    >
      <StudentDashboardContent />
    </Suspense>
  );
}
