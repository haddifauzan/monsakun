import { NextResponse } from "next/server";
import {
  generateClassroomCode,
  getAuthenticatedTeacher,
} from "@/lib/teacher-auth";
import { classroomSchema } from "@/lib/validations/classroom";

export async function GET() {
  const auth = await getAuthenticatedTeacher();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { supabase, user } = auth;

  const { data: classrooms, error } = await supabase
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
      levels ( id, status )
    `
    )
    .eq("teacher_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Gagal memuat daftar kelas." },
      { status: 500 }
    );
  }

  const formatted = (classrooms || []).map((cls) => {
    const studentCount = Array.isArray(cls.students) ? cls.students.length : 0;
    const levelRows = Array.isArray(cls.levels) ? cls.levels : [];

    return {
      id: cls.id,
      name: cls.name,
      description: cls.description || "",
      code: cls.code,
      status: cls.status,
      studentCount,
      totalLevels: levelRows.length,
      publishedLevels: levelRows.filter((l) => l.status === "published").length,
      createdAt: cls.created_at,
    };
  });

  return NextResponse.json({ classrooms: formatted });
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedTeacher();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = classroomSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data kelas tidak valid." },
        { status: 400 }
      );
    }

    const { supabase, user } = auth;
    const { name, description } = parsed.data;

    // Retry up to 5 times in case of rare random code collision
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = generateClassroomCode();
      const { data: created, error } = await supabase
        .from("classrooms")
        .insert({
          teacher_id: user.id,
          name,
          description: description || "",
          code,
          status: "active",
        })
        .select("id, name, description, code, status, created_at")
        .single();

      if (!error && created) {
        return NextResponse.json({ classroom: created }, { status: 201 });
      }

      if (error && error.code !== "23505") {
        return NextResponse.json(
          { error: "Gagal membuat kelas baru." },
          { status: 500 }
        );
      }
    }

    return NextResponse.json(
      { error: "Gagal menghasilkan kode kelas unik. Silakan coba lagi." },
      { status: 500 }
    );
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
