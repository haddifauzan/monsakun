import { NextResponse } from "next/server";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  MAX_QUESTIONS_PER_LEVEL,
  MIN_QUESTIONS_PER_LEVEL,
  updateLevelSchema,
} from "@/lib/validations/level";

async function getOwnedLevel(
  supabase: Awaited<ReturnType<typeof getAuthenticatedTeacher>> extends infer T
    ? T extends { supabase: infer S }
      ? S
      : never
    : never,
  userId: string,
  levelId: string
) {
  const { data: level } = await supabase
    .from("levels")
    .select(
      `
      id,
      classroom_id,
      level_number,
      title,
      description,
      position,
      status,
      created_at,
      updated_at,
      classrooms!inner (
        id,
        name,
        code,
        status,
        teacher_id
      )
    `
    )
    .eq("id", levelId)
    .eq("classrooms.teacher_id", userId)
    .maybeSingle();

  return level;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ levelId: string }> }
) {
  const auth = await getAuthenticatedTeacher();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { levelId } = await context.params;
  const { supabase, user } = auth;

  const level = await getOwnedLevel(supabase, user.id, levelId);
  if (!level) {
    return NextResponse.json(
      { error: "Level tidak ditemukan." },
      { status: 404 }
    );
  }

  const [{ data: levelQuestions }, { data: siblingLevels }] = await Promise.all(
    [
      supabase
        .from("level_questions")
        .select(
          `
          id,
          position,
          question_id,
          created_at,
          questions (
            id,
            operation_expression,
            instruction,
            is_default,
            level_number,
            hint,
            question_cards ( id )
          )
        `
        )
        .eq("level_id", levelId)
        .order("position", { ascending: true }),
      supabase
        .from("levels")
        .select("id, position")
        .eq("classroom_id", level.classroom_id),
    ]
  );

  const lqRows = levelQuestions || [];
  const lqIds = lqRows.map((row) => row.id);
  let attemptCount = 0;

  if (lqIds.length > 0) {
    const admin = createAdminClient();
    const { count } = await admin
      .from("attempts")
      .select("id", { count: "exact", head: true })
      .in("level_question_id", lqIds);
    attemptCount = count || 0;
  }

  const maxPosition = (siblingLevels || []).reduce(
    (max, item) => (item.position > max ? item.position : max),
    0
  );
  const isLastLevel = level.position === maxPosition;
  const questionCount = lqRows.length;

  return NextResponse.json({
    level: {
      id: level.id,
      classroom_id: level.classroom_id,
      level_number: level.level_number,
      title: level.title,
      description: level.description,
      position: level.position,
      status: level.status,
      created_at: level.created_at,
      updated_at: level.updated_at,
    },
    questions: lqRows.map((row) => {
      const q = Array.isArray(row.questions) ? row.questions[0] : row.questions;
      return {
        levelQuestionId: row.id,
        position: row.position,
        questionId: row.question_id,
        operationExpression: q?.operation_expression || "",
        instruction: q?.instruction || "",
        isDefault: Boolean(q?.is_default),
        hint: q?.hint || null,
        cardCount: Array.isArray(q?.question_cards)
          ? q.question_cards.length
          : 0,
      };
    }),
    meta: {
      questionCount,
      canPublish:
        questionCount >= MIN_QUESTIONS_PER_LEVEL &&
        questionCount <= MAX_QUESTIONS_PER_LEVEL,
      isLastLevel,
      attemptCount,
      canDelete: isLastLevel && attemptCount === 0,
    },
  });
}

export async function PATCH(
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
    const parsed = updateLevelSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data tidak valid." },
        { status: 400 }
      );
    }

    const { supabase, user } = auth;
    const level = await getOwnedLevel(supabase, user.id, levelId);

    if (!level) {
      return NextResponse.json(
        { error: "Level tidak ditemukan." },
        { status: 404 }
      );
    }

    if (parsed.data.status === "published") {
      const { count, error: countError } = await supabase
        .from("level_questions")
        .select("id", { count: "exact", head: true })
        .eq("level_id", levelId);

      if (countError) {
        return NextResponse.json(
          { error: "Gagal memvalidasi jumlah soal pada level." },
          { status: 500 }
        );
      }

      const questionCount = count || 0;
      if (
        questionCount < MIN_QUESTIONS_PER_LEVEL ||
        questionCount > MAX_QUESTIONS_PER_LEVEL
      ) {
        return NextResponse.json(
          {
            error: `Level hanya dapat dipublikasikan jika memiliki ${MIN_QUESTIONS_PER_LEVEL} hingga ${MAX_QUESTIONS_PER_LEVEL} soal valid (saat ini: ${questionCount} soal).`,
          },
          { status: 400 }
        );
      }
    }

    const { data: updated, error: updateError } = await supabase
      .from("levels")
      .update({
        ...parsed.data,
        updated_at: new Date().toISOString(),
      })
      .eq("id", levelId)
      .select(
        "id, classroom_id, level_number, title, description, position, status, updated_at"
      )
      .single();

    if (updateError || !updated) {
      return NextResponse.json(
        { error: "Gagal memperbarui level." },
        { status: 500 }
      );
    }

    return NextResponse.json({ level: updated });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ levelId: string }> }
) {
  const auth = await getAuthenticatedTeacher();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { levelId } = await context.params;
  const { supabase, user } = auth;

  const level = await getOwnedLevel(supabase, user.id, levelId);
  if (!level) {
    return NextResponse.json(
      { error: "Level tidak ditemukan." },
      { status: 404 }
    );
  }

  const { data: siblingLevels } = await supabase
    .from("levels")
    .select("id, position")
    .eq("classroom_id", level.classroom_id);

  const maxPosition = (siblingLevels || []).reduce(
    (max, item) => (item.position > max ? item.position : max),
    0
  );

  if (level.position !== maxPosition) {
    return NextResponse.json(
      {
        error: `Hanya level paling akhir (Level ${maxPosition}) yang dapat dihapus agar urutan tetap berurutan. Gunakan fitur Arsipkan untuk menonaktifkan level ini.`,
      },
      { status: 409 }
    );
  }

  const { data: lqRows } = await supabase
    .from("level_questions")
    .select("id")
    .eq("level_id", levelId);

  const lqIds = (lqRows || []).map((row) => row.id);
  if (lqIds.length > 0) {
    const admin = createAdminClient();
    const { count: attemptCount } = await admin
      .from("attempts")
      .select("id", { count: "exact", head: true })
      .in("level_question_id", lqIds);

    if ((attemptCount || 0) > 0) {
      return NextResponse.json(
        {
          error: `Level ini sudah memiliki riwayat pengerjaan siswa (${attemptCount} percobaan) sehingga tidak dapat dihapus. Gunakan fitur Arsipkan sebagai gantinya.`,
        },
        { status: 409 }
      );
    }
  }

  const { error: deleteError } = await supabase
    .from("levels")
    .delete()
    .eq("id", levelId);

  if (deleteError) {
    return NextResponse.json(
      { error: "Gagal menghapus level." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
