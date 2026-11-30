import type { Metadata } from "next";
import { TeacherAuthForm } from "@/components/auth/teacher-auth-form";

export const metadata: Metadata = {
  title: "Daftar Guru — MONSAKUN",
  description: "Buat akun guru MONSAKUN untuk mulai mengelola kelas dan soal cerita matematika.",
};

export default function TeacherRegisterPage() {
  return <TeacherAuthForm mode="register" />;
}
