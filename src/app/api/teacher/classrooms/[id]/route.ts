import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";

const updateClassroomSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Nama kelas minimal 3 karakter.")
    .max(80, "Nama kelas maksimal 80 karakter.")
    .optional(),
  description: z
    .string()
    .trim()
    .max(300, "Deskripsi maksimal 300 karakter.")
    .optional(),
  status: z.enum(["active", "archived"]).optional(),
});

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

  const { data: classroom, error } = await supabase
    .from("classrooms")
    .select(
      `
      id,
      name,
      description,
      code,
      status,
      created_at,
      students ( id ),
      levels (
        id,
        level_number,
        title,
        status,
        position,
        level_questions ( id )
      )
    `
    )
    .eq("id", id)
    .eq("teacher_id", user.id)
    .maybeSingle();

  if (error || !classroom) {
    return NextResponse.json(
      { error: "Kelas tidak ditemukan." },
      { status: 404 }
    );
  }

  return NextResponse.json({ classroom });
}

export async function PATCH(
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
    const parsed = updateClassroomSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data tidak valid." },
        { status: 400 }
      );
    }

    const { supabase, user } = auth;
    const { data: updated, error } = await supabase
      .from("classrooms")
      .update({
        ...parsed.data,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("teacher_id", user.id)
      .select("id, name, description, code, status, updated_at")
      .maybeSingle();

    if (error || !updated) {
      return NextResponse.json(
        { error: "Gagal memperbarui kelas atau kelas tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ classroom: updated });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthenticatedTeacher();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const { supabase, user } = auth;

  const { error } = await supabase
    .from("classrooms")
    .delete()
    .eq("id", id)
    .eq("teacher_id", user.id);

  if (error) {
    return NextResponse.json(
      { error: "Gagal menghapus kelas." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
