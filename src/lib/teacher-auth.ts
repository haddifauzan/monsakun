import "server-only";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Verifies the authenticated teacher via Supabase Auth and returns profile info.
 */
export async function getAuthenticatedTeacher() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: teacher } = await supabase
    .from("teachers")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();

  const fullName =
    teacher?.full_name ||
    (user.user_metadata?.full_name as string | undefined) ||
    "Guru";

  return {
    supabase,
    user,
    fullName,
  };
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/**
 * Generates a readable 6-character alphanumeric classroom code (excludes 0, O, 1, I).
 */
export function generateClassroomCode(): string {
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return code;
}
