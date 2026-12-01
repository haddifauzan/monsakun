import { NextResponse } from "next/server";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";
import { attachQuestionSchema } from "@/lib/validations/question";
import { MAX_QUESTIONS_PER_LEVEL } from "@/lib/validations/level";

export async function POST(
  request: Request,
  context: { params: Promise<{ levelId: string }> }
) {
  const auth = await getAuthenticatedTeacher();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { levelId } = await context.params;
    const body = await request.json();
    const parsed = attachQuestionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data tidak valid." },
        { status: 400 }
      );
    }

    const { supabase, user } = auth;

    const { data: level } = await supabase
      .from("levels")
      .select(
        `
        id,
        classroom_id,
        level_number,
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

    const { data: question } = await supabase
      .from("questions")
      .select("id, is_default, teacher_id, level_number")
      .eq("id", parsed.data.question_id)
      .maybeSingle();

    if (
      !question ||
      (!question.is_default && question.teacher_id !== user.id)
    ) {
      return NextResponse.json(
        { error: "Soal tidak ditemukan atau tidak dapat diakses." },
        { status: 404 }
      );
    }

    if (question.level_number !== level.level_number) {
      return NextResponse.json(
        {
          error: `Soal ini untuk Level ${question.level_number}, tidak sesuai dengan Level ${level.level_number}.`,
        },
        { status: 400 }
      );
    }

    const { data: existing, error: existingError } = await supabase
      .from("level_questions")
      .select("id, question_id, position")
      .eq("level_id", levelId)
      .order("position", { ascending: true });

    if (existingError) {
      return NextResponse.json(
        { error: "Gagal memeriksa daftar soal pada level." },
        { status: 500 }
      );
    }

    const rows = existing || [];
    if (rows.some((row) => row.question_id === question.id)) {
      return NextResponse.json(
        { error: "Soal ini sudah terpasang di level ini." },
        { status: 409 }
      );
    }

    if (rows.length >= MAX_QUESTIONS_PER_LEVEL) {
      return NextResponse.json(
        {
          error: `Level sudah mencapai batas maksimal ${MAX_QUESTIONS_PER_LEVEL} soal.`,
        },
        { status: 400 }
      );
    }

    const nextPosition =
      rows.length === 0
        ? 1
        : Math.max(...rows.map((r) => r.position)) + 1;

    const { data: created, error: insertError } = await supabase
      .from("level_questions")
      .insert({
        level_id: levelId,
        question_id: question.id,
        position: nextPosition,
      })
      .select("id, level_id, question_id, position, created_at")
      .single();

    if (insertError || !created) {
      return NextResponse.json(
        { error: "Gagal menyematkan soal ke level." },
        { status: 500 }
      );
    }

    return NextResponse.json({ levelQuestion: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
