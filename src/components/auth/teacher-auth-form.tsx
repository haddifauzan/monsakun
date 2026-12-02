"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Eye, EyeOff, Loader2, LogIn, UserPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  teacherLoginSchema,
  teacherRegisterSchema,
  type TeacherLoginFormValues,
  type TeacherRegisterFormValues,
} from "@/lib/validations/auth";
import {
  PencilSticker,
  StarSticker,
} from "@/components/common/kawaii-stickers";

interface TeacherAuthFormProps {
  mode: "login" | "register";
}

export function TeacherAuthForm({ mode }: TeacherAuthFormProps) {
  const router = useRouter();
  const isRegister = mode === "register";
  const [authError, setAuthError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const loginForm = useForm<TeacherLoginFormValues>({
    resolver: zodResolver(teacherLoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const registerForm = useForm<TeacherRegisterFormValues>({
    resolver: zodResolver(teacherRegisterSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const handleLogin = async (values: TeacherLoginFormValues) => {
    setAuthError(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });

    if (error) {
      setAuthError("Email atau kata sandi tidak valid. Silakan coba lagi.");
      return;
    }

    router.push("/teacher/dashboard");
    router.refresh();
  };

  const handleRegister = async (values: TeacherRegisterFormValues) => {
    setAuthError(null);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    const result = await res.json();
    if (!res.ok) {
      setAuthError(result.error || "Gagal mendaftarkan akun guru.");
      return;
    }

    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });

    if (signInError) {
      setAuthError("Akun berhasil dibuat, silakan masuk menggunakan akun baru Anda.");
      return;
    }

    router.push("/teacher/dashboard");
    router.refresh();
  };

  const isSubmitting = isRegister
    ? registerForm.formState.isSubmitting
    : loginForm.formState.isSubmitting;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5FC] text-[#333344] font-inter">
      {/* Top Navbar */}
      <header className="w-full bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 focus:outline-none"
          >
            <StarSticker className="w-7 h-7" />
            <span className="font-sans font-bold text-xl tracking-wide text-[#A51BB4]">
              MONSAKUN
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#777788] hover:text-[#333344] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </header>

      {/* Main Auth Card */}
      <main className="flex-1 flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200/80 shadow-sm p-7 sm:p-8">
          {/* Card Header */}
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <h1 className="font-sans text-2xl font-bold text-[#333344]">
                {isRegister ? "Daftar Akun Guru" : "Masuk Guru"}
              </h1>
              <p className="mt-1 text-sm text-[#777788]">
                Kelola kelas, level, dan soal cerita MONSAKUN
              </p>
            </div>
            <PencilSticker className="w-10 h-10 shrink-0" />
          </div>

          {/* Alert */}
          {authError && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-[#F45B5B]/30 bg-[#FDE0E0]/60 px-4 py-3 text-sm text-[#B82828]"
            >
              {authError}
            </div>
          )}

          {/* Login Form */}
          {!isRegister ? (
            <form
              onSubmit={loginForm.handleSubmit(handleLogin)}
              className="space-y-4"
              noValidate
            >
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-[#333344] mb-1.5"
                >
                  Email Guru
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="youremail@gmail.com"
                  className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-[#333344] placeholder:text-[#777788]/60 focus:border-[#A51BB4] focus:outline-none focus:ring-2 focus:ring-[#A51BB4]/20"
                  {...loginForm.register("email")}
                />
                {loginForm.formState.errors.email && (
                  <p className="mt-1 text-xs text-[#F45B5B]">
                    {loginForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-[#333344] mb-1.5"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className="w-full h-11 rounded-xl border border-slate-200 bg-white pl-3.5 pr-11 text-sm text-[#333344] placeholder:text-[#777788]/60 focus:border-[#A51BB4] focus:outline-none focus:ring-2 focus:ring-[#A51BB4]/20"
                    {...loginForm.register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#777788] hover:text-[#333344] hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {loginForm.formState.errors.password && (
                  <p className="mt-1 text-xs text-[#F45B5B]">
                    {loginForm.formState.errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#A51BB4] hover:bg-[#8E159B] disabled:opacity-60 text-sm font-semibold text-white transition-colors cursor-pointer"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LogIn className="w-4 h-4" />
                )}
                <span>
                  {isSubmitting ? "Memproses..." : "Masuk ke Dashboard Guru"}
                </span>
              </button>
            </form>
          ) : (
            /* Register Form */
            <form
              onSubmit={registerForm.handleSubmit(handleRegister)}
              className="space-y-4"
              noValidate
            >
              <div>
                <label
                  htmlFor="fullName"
                  className="block text-sm font-medium text-[#333344] mb-1.5"
                >
                  Nama Lengkap
                </label>
                <input
                  id="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="Ibu Ratna"
                  className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-[#333344] placeholder:text-[#777788]/60 focus:border-[#A51BB4] focus:outline-none focus:ring-2 focus:ring-[#A51BB4]/20"
                  {...registerForm.register("fullName")}
                />
                {registerForm.formState.errors.fullName && (
                  <p className="mt-1 text-xs text-[#F45B5B]">
                    {registerForm.formState.errors.fullName.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="register-email"
                  className="block text-sm font-medium text-[#333344] mb-1.5"
                >
                  Email Guru
                </label>
                <input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  placeholder="ratna.guru@sdn01.sch.id"
                  className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-[#333344] placeholder:text-[#777788]/60 focus:border-[#A51BB4] focus:outline-none focus:ring-2 focus:ring-[#A51BB4]/20"
                  {...registerForm.register("email")}
                />
                {registerForm.formState.errors.email && (
                  <p className="mt-1 text-xs text-[#F45B5B]">
                    {registerForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="register-password"
                  className="block text-sm font-medium text-[#333344] mb-1.5"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Minimal 6 karakter"
                    className="w-full h-11 rounded-xl border border-slate-200 bg-white pl-3.5 pr-11 text-sm text-[#333344] placeholder:text-[#777788]/60 focus:border-[#A51BB4] focus:outline-none focus:ring-2 focus:ring-[#A51BB4]/20"
                    {...registerForm.register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#777788] hover:text-[#333344] hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {registerForm.formState.errors.password && (
                  <p className="mt-1 text-xs text-[#F45B5B]">
                    {registerForm.formState.errors.password.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium text-[#333344] mb-1.5"
                >
                  Konfirmasi Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Ulangi kata sandi"
                    className="w-full h-11 rounded-xl border border-slate-200 bg-white pl-3.5 pr-11 text-sm text-[#333344] placeholder:text-[#777788]/60 focus:border-[#A51BB4] focus:outline-none focus:ring-2 focus:ring-[#A51BB4]/20"
                    {...registerForm.register("confirmPassword")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword
                        ? "Sembunyikan konfirmasi kata sandi"
                        : "Lihat konfirmasi kata sandi"
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#777788] hover:text-[#333344] hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {registerForm.formState.errors.confirmPassword && (
                  <p className="mt-1 text-xs text-[#F45B5B]">
                    {registerForm.formState.errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#A51BB4] hover:bg-[#8E159B] disabled:opacity-60 text-sm font-semibold text-white transition-colors cursor-pointer"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <UserPlus className="w-4 h-4" />
                )}
                <span>
                  {isSubmitting ? "Mendaftarkan..." : "Daftar Akun Guru"}
                </span>
              </button>
            </form>
          )}

          {/* Mode Switch Footer */}
          <p className="mt-5 text-center text-xs sm:text-sm text-[#777788]">
            {isRegister ? (
              <>
                Sudah punya akun guru?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-[#A51BB4] hover:underline"
                >
                  Masuk di sini
                </Link>
              </>
            ) : (
              <>
                Belum punya akun guru?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-[#A51BB4] hover:underline"
                >
                  Daftar sekarang
                </Link>
              </>
            )}
          </p>
        </div>
      </main>
    </div>
  );
}
