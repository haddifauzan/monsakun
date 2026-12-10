import { Suspense } from "react";
import type { Metadata } from "next";
import { getStudentSession } from "@/lib/student-session";
import { StudentJoinStepper } from "@/components/student/student-join-stepper";

export const metadata: Metadata = {
  title: "Gabung Kelas - MONSAKUN",
  description: "Masukkan kode kelas dari gurumu dan mulai bermain soal cerita MONSAKUN.",
};

async function JoinPageContent() {
  const session = await getStudentSession();

  return (
    <StudentJoinStepper
      activeSession={
        session
          ? {
              name: session.name,
              classroomName: session.classroomName,
              classroomCode: session.classroomCode,
            }
          : null
      }
    />
  );
}

export default function JoinPage() {
  return (
    <Suspense fallback={<StudentJoinStepper activeSession={null} />}>
      <JoinPageContent />
    </Suspense>
  );
}
