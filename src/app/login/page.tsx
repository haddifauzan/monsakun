import type { Metadata } from "next";
import { TeacherAuthForm } from "@/components/auth/teacher-auth-form";

export const metadata: Metadata = {
  title: "Masuk Guru — MONSAKUN",
  description: "Masuk ke dashboard guru MONSAKUN untuk mengelola kelas, level, dan soal cerita.",
};

export default function TeacherLoginPage() {
  return <TeacherAuthForm mode="login" />;
}
