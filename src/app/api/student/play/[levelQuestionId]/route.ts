import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/student-session";
import { getPlayableLevelQuestionForStudent } from "@/lib/student-gameplay";

export async function GET(
  _request: Request,
  context: { params: Promise<{ levelQuestionId: string }> }
) {
  const session = await getStudentSession();
  if (!session) {
    return NextResponse.json(
      { error: "Sesi siswa tidak ditemukan atau tidak valid." },
      { status: 401 }
    );
  }

  try {
    const { levelQuestionId } = await context.params;
    const result = await getPlayableLevelQuestionForStudent(
      session.id,
      session.classroomId,
      levelQuestionId
    );

    if (result.status === "not_found") {
      return NextResponse.json(
        { error: "Soal tidak ditemukan." },
        { status: 404 }
      );
    }

    if (result.status === "locked") {
      return NextResponse.json({ error: result.message }, { status: 403 });
    }

    return NextResponse.json({ question: result.data });
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat soal permainan." },
      { status: 500 }
    );
  }
}
