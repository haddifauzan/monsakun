import { NextResponse } from "next/server";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";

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
      { error: "Gagal memuat ringkasan dashboard." },
      { status: 500 }
    );
  }

  const { count: customQuestionsCount } = await supabase
    .from("questions")
    .select("id", { count: "exact", head: true })
    .eq("teacher_id", user.id)
    .eq("is_default", false);

  const formattedClassrooms = (classrooms || []).map((cls) => {
    const studentCount = Array.isArray(cls.students) ? cls.students.length : 0;
    const levelRows = Array.isArray(cls.levels) ? cls.levels : [];
    const totalLevels = levelRows.length;
    const publishedLevels = levelRows.filter(
      (lvl) => lvl.status === "published"
    ).length;

    return {
      id: cls.id,
      name: cls.name,
      description: cls.description || "",
      code: cls.code,
      status: cls.status,
      studentCount,
      totalLevels,
      publishedLevels,
      createdAt: cls.created_at,
    };
  });

  const stats = {
    totalClassrooms: formattedClassrooms.length,
    activeStudents: formattedClassrooms.reduce(
      (sum, cls) => sum + cls.studentCount,
      0
    ),
    publishedLevels: formattedClassrooms.reduce(
      (sum, cls) => sum + cls.publishedLevels,
      0
    ),
    customQuestions: customQuestionsCount || 0,
  };

  return NextResponse.json({
    stats,
    classrooms: formattedClassrooms,
  });
}
