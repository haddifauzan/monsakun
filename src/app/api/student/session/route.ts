import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/student-session";

export async function GET() {
  const session = await getStudentSession();

  if (!session) {
    return NextResponse.json(
      { error: "Sesi siswa tidak ditemukan atau tidak valid." },
      { status: 401 }
    );
  }

  return NextResponse.json({
    student: {
      id: session.id,
      name: session.name,
      classroomId: session.classroomId,
      classroomCode: session.classroomCode,
      classroomName: session.classroomName,
      teacherName: session.teacherName,
      createdAt: session.createdAt,
    },
  });
}
