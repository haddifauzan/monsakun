import { NextResponse } from "next/server";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";
import { createLevelSchema } from "@/lib/validations/level";
import type { LevelNumber } from "@/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthenticatedTeacher();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const { supabase, user } = auth;

  const { data: classroom } = await supabase
    .from("classrooms")
    .select("id")
    .eq("id", id)
    .eq("teacher_id", user.id)
    .maybeSingle();

  if (!classroom) {
    return NextResponse.json(
      { error: "Kelas tidak ditemukan." },
      { status: 404 }
    );
  }

  const { data: levels, error } = await supabase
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
      level_questions ( id )
    `
    )
    .eq("classroom_id", id)
    .order("position", { ascending: true });

  if (error) {
    return NextResponse.json(
      { error: "Gagal mengambil daftar level." },
      { status: 500 }
    );
  }

  const formatted = (levels || []).map((lvl) => ({
    id: lvl.id,
    classroom_id: lvl.classroom_id,
    level_number: lvl.level_number,
    title: lvl.title,
    description: lvl.description,
    position: lvl.position,
    status: lvl.status,
    created_at: lvl.created_at,
    updated_at: lvl.updated_at,
    question_count: Array.isArray(lvl.level_questions)
      ? lvl.level_questions.length
      : 0,
  }));

  const maxLevel =
    formatted.length === 0
      ? 0
      : Math.max(...formatted.map((l) => l.level_number));
  const nextAllowedLevelNumber = maxLevel >= 5 ? null : maxLevel + 1;

  return NextResponse.json({
    levels: formatted,
    nextAllowedLevelNumber,
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthenticatedTeacher();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = createLevelSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data level tidak valid." },
        { status: 400 }
      );
    }

    const { supabase, user } = auth;

    const { data: classroom } = await supabase
      .from("classrooms")
      .select("id")
      .eq("id", id)
      .eq("teacher_id", user.id)
      .maybeSingle();

    if (!classroom) {
      return NextResponse.json(
        { error: "Kelas tidak ditemukan." },
        { status: 404 }
      );
    }

    const { data: existingLevels, error: existingError } = await supabase
      .from("levels")
      .select("level_number, position")
      .eq("classroom_id", id)
      .order("level_number", { ascending: true });

    if (existingError) {
      return NextResponse.json(
        { error: "Gagal memvalidasi urutan level." },
        { status: 500 }
      );
    }

    const existing = existingLevels || [];
    const maxLevel =
      existing.length === 0
        ? 0
        : Math.max(...existing.map((l) => l.level_number));

    if (maxLevel >= 5) {
      return NextResponse.json(
        { error: "Semua level (Level 1–5) sudah ditambahkan di kelas ini." },
        { status: 400 }
      );
    }

    const expectedNext = maxLevel + 1;
    const requestedNumber = parsed.data.level_number as LevelNumber;

    if (requestedNumber !== expectedNext) {
      return NextResponse.json(
        {
          error: `Penambahan level harus berurutan. Level berikutnya yang dapat ditambahkan adalah Level ${expectedNext}.`,
        },
        { status: 400 }
      );
    }

    const { data: template, error: templateError } = await supabase
      .from("level_templates")
      .select("level_number, title, description")
      .eq("level_number", requestedNumber)
      .maybeSingle();

    if (templateError || !template) {
      return NextResponse.json(
        { error: "Definisi template level tidak ditemukan." },
        { status: 404 }
      );
    }

    const { data: created, error: insertError } = await supabase
      .from("levels")
      .insert({
        classroom_id: id,
        level_number: template.level_number,
        title: template.title,
        description: template.description,
        position: template.level_number,
        status: "draft",
      })
      .select(
        "id, classroom_id, level_number, title, description, position, status, created_at, updated_at"
      )
      .single();

    if (insertError || !created) {
      return NextResponse.json(
        { error: "Gagal menambahkan level baru." },
        { status: 500 }
      );
    }

    return NextResponse.json({ level: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
