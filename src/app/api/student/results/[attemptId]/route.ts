import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/student-session";
import { getStudentAttemptResult } from "@/lib/student-gameplay";

export async function GET(
  _request: Request,
  context: { params: Promise<{ attemptId: string }> }
) {
  const session = await getStudentSession();
  if (!session) {
    return NextResponse.json(
      { error: "Sesi siswa tidak ditemukan atau tidak valid." },
      { status: 401 }
    );
  }

  try {
    const { attemptId } = await context.params;
    const result = await getStudentAttemptResult(
      session.id,
      session.classroomId,
      attemptId
    );

    if (!result) {
      return NextResponse.json(
        { error: "Hasil percobaan tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ result });
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat hasil percobaan." },
      { status: 500 }
    );
  }
}
