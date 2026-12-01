import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/student-session";
import { getStudentProgressSnapshot } from "@/lib/student-progress";

export async function GET() {
  const session = await getStudentSession();

  if (!session) {
    return NextResponse.json(
      { error: "Sesi siswa tidak ditemukan atau tidak valid." },
      { status: 401 }
    );
  }

  try {
    const snapshot = await getStudentProgressSnapshot(
      session.id,
      session.classroomId
    );

    return NextResponse.json({
      classroom: {
        id: session.classroomId,
        name: session.classroomName,
      },
      levels: snapshot.levels,
      summary: {
        totalScore: snapshot.totalScore,
        completedQuestions: snapshot.completedQuestions,
        completedLevels: snapshot.completedLevels,
        publishedLevelsCount: snapshot.publishedLevelsCount,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat daftar level siswa." },
      { status: 500 }
    );
  }
}
