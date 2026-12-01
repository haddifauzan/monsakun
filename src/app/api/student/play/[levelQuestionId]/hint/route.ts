import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/student-session";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPlayableLevelQuestionForStudent } from "@/lib/student-gameplay";

export async function POST(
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
    const playable = await getPlayableLevelQuestionForStudent(
      session.id,
      session.classroomId,
      levelQuestionId
    );

    if (playable.status === "not_found") {
      return NextResponse.json(
        { error: "Soal tidak ditemukan." },
        { status: 404 }
      );
    }

    if (playable.status === "locked") {
      return NextResponse.json({ error: playable.message }, { status: 403 });
    }

    const admin = createAdminClient();

    // Verify student has made at least 1 incorrect attempt on this question
    const { count: incorrectCount, error: countError } = await admin
      .from("attempts")
      .select("id", { count: "exact", head: true })
      .eq("student_id", session.id)
      .eq("level_question_id", levelQuestionId)
      .eq("is_correct", false);

    if (countError) {
      return NextResponse.json(
        { error: "Gagal memverifikasi status petunjuk." },
        { status: 500 }
      );
    }

    if (!incorrectCount || incorrectCount < 1) {
      return NextResponse.json(
        {
          error:
            "Petunjuk baru tersedia setelah kamu mencoba menjawab minimal 1 kali.",
        },
        { status: 403 }
      );
    }

    const { data: questionRow, error: qError } = await admin
      .from("questions")
      .select("hint")
      .eq("id", playable.data.questionId)
      .single();

    if (qError || !questionRow) {
      return NextResponse.json(
        { error: "Gagal memuat petunjuk soal." },
        { status: 500 }
      );
    }

    if (!questionRow.hint || questionRow.hint.trim().length === 0) {
      return NextResponse.json(
        { error: "Soal ini tidak memiliki petunjuk." },
        { status: 404 }
      );
    }

    return NextResponse.json({ hint: questionRow.hint });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memuat petunjuk." },
      { status: 500 }
    );
  }
}
