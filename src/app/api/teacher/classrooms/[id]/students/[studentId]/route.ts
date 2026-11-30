import { NextResponse } from "next/server";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";
import { createAdminClient } from "@/lib/supabase/admin";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string; studentId: string }> }
) {
  const auth = await getAuthenticatedTeacher();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, studentId } = await context.params;
  const { supabase, user } = auth;

  // Verify teacher owns this classroom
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

  const admin = createAdminClient();
  const { error } = await admin
    .from("students")
    .delete()
    .eq("id", studentId)
    .eq("classroom_id", id);

  if (error) {
    return NextResponse.json(
      { error: "Gagal mengeluarkan siswa dari kelas." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
