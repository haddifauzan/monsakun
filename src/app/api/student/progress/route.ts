import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/student-session";
import { getStudentProgressDetail } from "@/lib/progress-leaderboard";

export async function GET() {
  const session = await getStudentSession();
  if (!session) {
    return NextResponse.json(
      { error: "Sesi siswa tidak ditemukan atau tidak valid." },
      { status: 401 }
    );
  }

  try {
    const progress = await getStudentProgressDetail(
      session.id,
      session.classroomId
    );

    return NextResponse.json({
      student: {
        id: session.id,
        name: session.name,
      },
      classroom: {
        id: session.classroomId,
        name: session.classroomName,
      },
      ...progress,
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat progres siswa." },
      { status: 500 }
    );
  }
}
