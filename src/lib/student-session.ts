import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { StudentSession } from "@/types";

export const STUDENT_SESSION_COOKIE = "monsakun_student_session";

/**
 * Validates the student's httpOnly session cookie against `students.session_token`
 * and returns the active student + classroom context, or null if invalid/missing.
 */
export async function getStudentSession(): Promise<
  (StudentSession & { createdAt: string; teacherName: string }) | null
> {
  await connection();
  const cookieStore = await cookies();
  const token = cookieStore.get(STUDENT_SESSION_COOKIE)?.value;

  if (!token) {
    return null;
  }

  const admin = createAdminClient();
  const { data: student, error } = await admin
    .from("students")
    .select(
      `
      id,
      name,
      classroom_id,
      session_token,
      created_at,
      classrooms (
        id,
        name,
        code,
        status,
        teachers (
          full_name
        )
      )
    `
    )
    .eq("session_token", token)
    .single();

  if (error || !student || !student.classrooms) {
    return null;
  }

  const classroom = Array.isArray(student.classrooms)
    ? student.classrooms[0]
    : student.classrooms;

  if (!classroom || classroom.status !== "active") {
    return null;
  }

  const teacher = Array.isArray(classroom.teachers)
    ? classroom.teachers[0]
    : classroom.teachers;

  return {
    id: student.id,
    name: student.name,
    classroomId: student.classroom_id,
    classroomCode: classroom.code,
    classroomName: classroom.name,
    sessionToken: student.session_token,
    createdAt: student.created_at,
    teacherName: teacher?.full_name || "Guru",
  };
}
