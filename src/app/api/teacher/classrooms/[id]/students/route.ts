import { NextResponse } from "next/server";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthenticatedTeacher();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const { supabase, user } = auth;

  // Verify classroom ownership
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

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() || "";

  const admin = createAdminClient();
  let studentQuery = admin
    .from("students")
    .select(
      `
      id,
      name,
      created_at,
      last_active_at,
      question_progress (
        best_score,
        is_completed
      )
    `
    )
    .eq("classroom_id", id)
    .order("created_at", { ascending: false });

  if (query) {
    studentQuery = studentQuery.ilike("name", `%${query}%`);
  }

  const { data: students, error } = await studentQuery;

  if (error) {
    return NextResponse.json(
      { error: "Gagal memuat daftar siswa." },
      { status: 500 }
    );
  }

  const formatted = (students || []).map((student) => {
    const progressRows = Array.isArray(student.question_progress)
      ? student.question_progress
      : [];

    const totalScore = progressRows.reduce(
      (sum, row) => sum + (row.best_score || 0),
      0
    );
    const completedQuestions = progressRows.filter(
      (row) => row.is_completed
    ).length;

    return {
      id: student.id,
      name: student.name,
      createdAt: student.created_at,
      lastActiveAt: student.last_active_at,
      totalScore,
      completedQuestions,
    };
  });

  return NextResponse.json({ students: formatted });
}
