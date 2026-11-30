import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "@/components/auth/logout-button";

async function TeacherDashboardContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: teacher } = await supabase
    .from("teachers")
    .select("full_name")
    .eq("id", user.id)
    .single();

  const fullName =
    teacher?.full_name ||
    (user.user_metadata?.full_name as string | undefined) ||
    "Guru";

  return (
    <div className="max-w-4xl mx-auto rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A51BB4]">
            Teacher Dashboard (F01 Verified)
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#333344]">
            Selamat datang, {fullName}!
          </h1>
          <p className="mt-1 text-sm text-[#777788]">
            Login sebagai {user.email}. Halaman dashboard lengkap akan dibangun
            pada branch{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
              feature/f03-teacher-classroom
            </code>
            .
          </p>
        </div>

        <LogoutButton />
      </div>
    </div>
  );
}

export default function TeacherDashboardPlaceholderPage() {
  return (
    <div className="min-h-screen bg-[#F7F5FC] text-[#333344] p-6 sm:p-10">
      <Suspense
        fallback={
          <div className="max-w-4xl mx-auto rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm text-sm text-[#777788]">
            Memuat dashboard guru...
          </div>
        }
      >
        <TeacherDashboardContent />
      </Suspense>
    </div>
  );
}
