import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";

const validateCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(6, "Kode kelas terdiri dari 6 karakter.")
    .max(8, "Kode kelas maksimal 8 karakter.")
    .regex(/^[A-Za-z0-9]+$/, "Kode kelas hanya boleh berisi huruf dan angka.")
    .transform((val) => val.toUpperCase()),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = validateCodeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Format kode kelas tidak valid." },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const { data: classroom, error } = await admin
      .from("classrooms")
      .select(
        `
        id,
        name,
        code,
        status,
        teachers (
          full_name
        )
      `
      )
      .eq("code", parsed.data.code)
      .eq("status", "active")
      .single();

    if (error || !classroom) {
      return NextResponse.json(
        { error: "Kode kelas tidak ditemukan. Cek lagi ya!" },
        { status: 404 }
      );
    }

    const teacher = Array.isArray(classroom.teachers)
      ? classroom.teachers[0]
      : classroom.teachers;

    return NextResponse.json({
      classroom: {
        id: classroom.id,
        name: classroom.name,
        code: classroom.code,
        teacherName: teacher?.full_name || "Guru",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memeriksa kode kelas." },
      { status: 500 }
    );
  }
}
