import crypto from "crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { studentJoinSchema } from "@/lib/validations/auth";
import { STUDENT_SESSION_COOKIE } from "@/lib/student-session";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const recoverExisting = Boolean(body?.recoverExisting);
    const parsed = studentJoinSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data tidak valid." },
        { status: 400 }
      );
    }

    const { code, name } = parsed.data;
    const admin = createAdminClient();

    // 1. Verify active classroom exists
    const { data: classroom, error: classroomError } = await admin
      .from("classrooms")
      .select("id, name, code, status")
      .eq("code", code)
      .eq("status", "active")
      .single();

    if (classroomError || !classroom) {
      return NextResponse.json(
        { error: "Kode kelas tidak ditemukan. Cek lagi ya!" },
        { status: 404 }
      );
    }

    // 2. Check existing student name in this classroom (case-insensitive)
    const { data: existingStudent } = await admin
      .from("students")
      .select("id, name, classroom_id")
      .eq("classroom_id", classroom.id)
      .ilike("name", name)
      .maybeSingle();

    const sessionToken = crypto.randomBytes(32).toString("hex");
    let studentRecord: { id: string; name: string; classroom_id: string } | null = null;

    if (existingStudent) {
      if (!recoverExisting) {
        return NextResponse.json(
          {
            code: "NAME_EXISTS",
            error: `Nama "${existingStudent.name}" sudah ada di kelas ini. Apakah ini kamu untuk melanjutkan progres?`,
          },
          { status: 409 }
        );
      }

      // Recover existing student session without losing progress
      const { data: updated, error: updateError } = await admin
        .from("students")
        .update({
          session_token: sessionToken,
          last_active_at: new Date().toISOString(),
        })
        .eq("id", existingStudent.id)
        .select("id, name, classroom_id")
        .single();

      if (updateError || !updated) {
        return NextResponse.json(
          { error: "Gagal memulihkan sesi siswa. Silakan coba lagi." },
          { status: 500 }
        );
      }

      studentRecord = updated;
    } else {
      // 3. Insert new student
      const { data: inserted, error: insertError } = await admin
        .from("students")
        .insert({
          classroom_id: classroom.id,
          name,
          session_token: sessionToken,
        })
        .select("id, name, classroom_id")
        .single();

      if (insertError || !inserted) {
        return NextResponse.json(
          { error: "Gagal bergabung ke kelas. Silakan coba lagi." },
          { status: 500 }
        );
      }

      studentRecord = inserted;

      // 4. Automatically unlock the first published level (if any)
      const { data: firstLevel } = await admin
        .from("levels")
        .select("id")
        .eq("classroom_id", classroom.id)
        .eq("status", "published")
        .order("position", { ascending: true })
        .limit(1)
        .maybeSingle();

      if (firstLevel) {
        await admin.from("level_progress").insert({
          student_id: studentRecord.id,
          level_id: firstLevel.id,
          status: "unlocked",
        });
      }
    }

    // 5. Issue httpOnly session cookie
    const response = NextResponse.json(
      {
        student: {
          id: studentRecord.id,
          name: studentRecord.name,
          classroomId: classroom.id,
          classroomName: classroom.name,
          classroomCode: classroom.code,
        },
      },
      { status: existingStudent ? 200 : 201 }
    );

    response.cookies.set(STUDENT_SESSION_COOKIE, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
