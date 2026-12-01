import { NextResponse } from "next/server";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { MIN_QUESTIONS_PER_LEVEL } from "@/lib/validations/level";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ levelId: string; levelQuestionId: string }> }
) {
  const auth = await getAuthenticatedTeacher();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { levelId, levelQuestionId } = await context.params;
  const { supabase, user } = auth;

  const { data: level } = await supabase
    .from("levels")
    .select(
      `
      id,
      status,
      classrooms!inner (
        id,
        teacher_id
      )
    `
    )
    .eq("id", levelId)
    .eq("classrooms.teacher_id", user.id)
    .maybeSingle();

  if (!level) {
    return NextResponse.json(
      { error: "Level tidak ditemukan." },
      { status: 404 }
    );
  }

  const { data: targetRow } = await supabase
    .from("level_questions")
    .select("id")
    .eq("id", levelQuestionId)
    .eq("level_id", levelId)
    .maybeSingle();

  if (!targetRow) {
    return NextResponse.json(
      { error: "Soal tidak ditemukan pada level ini." },
      { status: 404 }
    );
  }

  const admin = createAdminClient();
  const { count: attemptCount } = await admin
    .from("attempts")
    .select("id", { count: "exact", head: true })
    .eq("level_question_id", levelQuestionId);

  if ((attemptCount || 0) > 0) {
    return NextResponse.json(
      {
        error: `Soal ini sudah memiliki riwayat pengerjaan siswa (${attemptCount} percobaan) sehingga tidak dapat dilepas dari level.`,
      },
      { status: 409 }
    );
  }

  const { error: deleteError } = await supabase
    .from("level_questions")
    .delete()
    .eq("id", levelQuestionId)
    .eq("level_id", levelId);

  if (deleteError) {
    return NextResponse.json(
      { error: "Gagal melepas soal dari level." },
      { status: 500 }
    );
  }

  const { data: remaining } = await supabase
    .from("level_questions")
    .select("id, position")
    .eq("level_id", levelId)
    .order("position", { ascending: true });

  const remainingRows = remaining || [];
  for (let i = 0; i < remainingRows.length; i++) {
    const targetPos = i + 1;
    if (remainingRows[i].position !== targetPos) {
      await supabase
        .from("level_questions")
        .update({ position: targetPos })
        .eq("id", remainingRows[i].id)
        .eq("level_id", levelId);
    }
  }

  let revertedToDraft = false;
  if (
    level.status === "published" &&
    remainingRows.length < MIN_QUESTIONS_PER_LEVEL
  ) {
    await supabase
      .from("levels")
      .update({ status: "draft", updated_at: new Date().toISOString() })
      .eq("id", levelId);
    revertedToDraft = true;
  }

  return NextResponse.json({
    success: true,
    remainingCount: remainingRows.length,
    revertedToDraft,
  });
}
