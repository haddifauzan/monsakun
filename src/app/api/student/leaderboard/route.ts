import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/student-session";
import { getClassroomLeaderboard } from "@/lib/progress-leaderboard";

export async function GET() {
  const session = await getStudentSession();
  if (!session) {
    return NextResponse.json(
      { error: "Sesi siswa tidak ditemukan atau tidak valid." },
      { status: 401 }
    );
  }

  try {
    const entries = await getClassroomLeaderboard(session.classroomId);

    return NextResponse.json({
      classroom: {
        id: session.classroomId,
        name: session.classroomName,
      },
      currentStudentId: session.id,
      entries,
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat papan skor kelas." },
      { status: 500 }
    );
  }
}
