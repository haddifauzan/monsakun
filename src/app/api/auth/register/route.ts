import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { teacherRegisterSchema } from "@/lib/validations/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = teacherRegisterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pendaftaran tidak valid." },
        { status: 400 }
      );
    }

    const { fullName, email, password } = parsed.data;
    const admin = createAdminClient();

    const { error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
      },
    });

    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes("already") || msg.includes("registered") || msg.includes("exists")) {
        return NextResponse.json(
          { error: "Email ini sudah terdaftar. Silakan masuk." },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: error.message || "Gagal mendaftarkan akun guru." },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
