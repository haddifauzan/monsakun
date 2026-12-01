import { NextResponse } from "next/server";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";
import { getClassroomLeaderboard } from "@/lib/progress-leaderboard";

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
    .select("id, name")
    .eq("id", id)
    .eq("teacher_id", user.id)
    .maybeSingle();

  if (!classroom) {
    return NextResponse.json(
      { error: "Kelas tidak ditemukan." },
      { status: 404 }
    );
  }

  try {
    const entries = await getClassroomLeaderboard(classroom.id);
    return NextResponse.json({
      classroom,
      entries,
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat papan skor kelas." },
      { status: 500 }
    );
  }
}
