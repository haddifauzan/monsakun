import { NextResponse } from "next/server";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";

export async function GET() {
  const auth = await getAuthenticatedTeacher();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { supabase } = auth;
  const { data: templates, error } = await supabase
    .from("level_templates")
    .select("level_number, title, description")
    .order("level_number", { ascending: true });

  if (error) {
    return NextResponse.json(
      { error: "Gagal mengambil daftar template level." },
      { status: 500 }
    );
  }

  return NextResponse.json({ templates: templates || [] });
}
