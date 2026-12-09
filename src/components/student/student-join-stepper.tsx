"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import {
  MultiplySticker,
  PlusSticker,
  StarSticker,
  TargetSticker,
} from "@/components/common/kawaii-stickers";
import { LeaveClassroomDialog } from "@/components/student/leave-classroom-dialog";
import { playSound } from "@/lib/student-sound";

const PATTERN_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="84" height="84" viewBox="0 0 84 84" fill="none">
    <path d="M18 12V22M13 17H23" stroke="white" stroke-opacity="0.09" stroke-width="2" stroke-linecap="round"/>
    <circle cx="60" cy="20" r="5" stroke="white" stroke-opacity="0.09" stroke-width="2"/>
    <rect x="54" y="54" width="11" height="11" rx="3" transform="rotate(15 54 54)" stroke="white" stroke-opacity="0.09" stroke-width="2"/>
    <path d="M20 58V66M16 62H24" stroke="white" stroke-opacity="0.07" stroke-width="2" stroke-linecap="round"/>
  </svg>`
);

interface ValidatedClassroom {
  id: string;
  name: string;
  code: string;
  teacherName: string;
}

interface ActiveStudentSession {
  name: string;
  classroomName: string;
  classroomCode: string;
}

interface StudentJoinStepperProps {
  activeSession: ActiveStudentSession | null;
}

export function StudentJoinStepper({ activeSession }: StudentJoinStepperProps) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [classroom, setClassroom] = useState<ValidatedClassroom | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nameExistsPrompt, setNameExistsPrompt] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isCodeReady = code.trim().length >= 6;
  const isNameReady = name.trim().length >= 2;

  const handleValidateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCodeReady) return;

    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/student/validate-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim().toUpperCase() }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Kode kelas tidak ditemukan. Cek lagi ya!");
        return;
      }

      setClassroom(data.classroom);
      setStep(2);
    } catch {
      setError("Gagal memeriksa kode kelas. Periksa koneksi internetmu ya.");
    } finally {
      setLoading(false);
    }
  };

  const submitJoin = async (recoverExisting = false) => {
    if (!classroom || !isNameReady) return;

    setError(null);
    setNameExistsPrompt(null);
    setLoading(true);
    try {
      const res = await fetch("/api/student/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: classroom.code,
          name: name.trim(),
          recoverExisting,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 409 && data.code === "NAME_EXISTS") {
          setNameExistsPrompt(data.error);
          return;
        }
        setError(data.error || "Gagal masuk ke kelas. Coba lagi ya!");
        return;
      }

      router.push("/student/dashboard");
      router.refresh();
    } catch {
      setError("Gagal bergabung ke kelas. Periksa koneksi internetmu ya.");
    } finally {
      setLoading(false);
    }
  };

  const handleJoinClassroom = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitJoin(false);
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-[#9B17AC] text-white selection:bg-[#FFC928] selection:text-[#333344]"
      style={{
        backgroundImage: `url("data:image/svg+xml,${PATTERN_SVG}")`,
      }}
    >
      {/* Top Navbar (tanpa tombol Kembali ke Beranda) */}
      <header className="w-full max-w-6xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between shrink-0">
        <Link
          href="/"
          onClick={() => playSound("back")}
          className="inline-flex items-center gap-2.5 group focus:outline-none"
        >
          <StarSticker className="w-8 h-8 transition-transform duration-200 group-hover:scale-110" />
          <span className="font-bold text-2xl tracking-wide text-white">
            MONSAKUN
          </span>
        </Link>

        <Link
          href="/login"
          onClick={() => playSound("select")}
          className="inline-flex items-center gap-1 text-sm sm:text-base font-medium text-white/90 hover:text-white underline underline-offset-4 transition-colors"
        >
          <span>Saya Guru</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </header>

      {/* Main Centered Join Card */}
      <main className="flex-1 flex items-center justify-center px-5 pb-12 pt-4">
        <div className="relative w-full max-w-md">
          {/* Decorative Kawaii Stickers around card corners */}
          <PlusSticker className="hidden sm:block absolute -left-8 -top-7 w-12 h-12 -rotate-6 pointer-events-none z-10" />
          <StarSticker className="hidden sm:block absolute -right-7 -top-8 w-12 h-12 rotate-6 pointer-events-none z-10" />
          <MultiplySticker className="hidden sm:block absolute -left-6 -bottom-7 w-11 h-11 -rotate-6 pointer-events-none z-10" />
          <TargetSticker className="hidden sm:block absolute -right-7 -bottom-6 w-12 h-12 rotate-6 pointer-events-none z-10" />

          <div className="w-full rounded-[28px] bg-white p-7 sm:p-8 text-[#333344] shadow-xl">
            {activeSession ? (
              /* Already in a classroom */
              <div className="text-center space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#D5F4EA] px-4 py-1.5 text-sm font-semibold text-[#0E7A5C]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{activeSession.classroomName}</span>
                </div>

                <div>
                  <h1 className="text-3xl font-bold text-[#333344]">
                    Halo, {activeSession.name}!
                  </h1>
                  <p className="mt-2 text-base text-[#777788]">
                    Kamu sudah terdaftar di{" "}
                    <strong className="text-[#333344]">
                      {activeSession.classroomName}
                    </strong>
                    .
                  </p>
                </div>

                <div className="flex flex-col gap-3 pt-2">
                  <Link
                    href="/student/dashboard"
                    onClick={() => playSound("click")}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#FFC928] hover:bg-[#FFD34E] px-6 py-3.5 text-lg font-bold text-[#333344] shadow-[0_3px_0_#D9A400] active:translate-y-0.5 active:shadow-none transition-all"
                  >
                    <span>Lanjut Main</span>
                    <ArrowRight className="w-5 h-5" />
                  </Link>

                  <LeaveClassroomDialog
                    classroomName={activeSession.classroomName}
                    triggerClassName="w-full inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#F45B5B]/40 px-5 py-3 text-base font-bold text-[#C93636] hover:bg-[#FDE0E0]/60 transition-colors cursor-pointer"
                  />
                </div>
              </div>
            ) : step === 1 ? (
              /* Step 1: Enter 6-char Classroom Code */
              <div>
                <div className="text-center mb-6">
                  <h1 className="text-3xl sm:text-[32px] font-bold text-[#333344]">
                    Ayo masuk kelas!
                  </h1>
                  <p className="mt-1.5 text-base text-[#777788]">
                    Masukkan kode kelas dari gurumu
                  </p>
                </div>

                <form onSubmit={handleValidateCode} className="space-y-4">
                  <div>
                    <label
                      htmlFor="classroom-code"
                      className="block text-sm font-bold text-[#333344] mb-2"
                    >
                      Kode Kelas (6 karakter)
                    </label>
                    <input
                      id="classroom-code"
                      type="text"
                      inputMode="text"
                      autoCapitalize="characters"
                      autoComplete="off"
                      maxLength={8}
                      value={code}
                      onChange={(e) => {
                        setError(null);
                        setCode(
                          e.target.value.replace(/[^A-Za-z0-9]/g, "").toUpperCase()
                        );
                      }}
                      placeholder="MTKA01"
                      className="w-full h-15 rounded-2xl border-2 border-slate-200 bg-white px-4 text-center text-2xl font-bold tracking-[0.35em] text-[#333344] placeholder:text-[#777788]/40 focus:border-[#A51BB4] focus:outline-none"
                    />
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl border border-[#F45B5B]/40 bg-[#FDE0E0]/70 px-4 py-3 text-sm sm:text-base text-[#C93636] flex items-start gap-2.5"
                    >
                      <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={!isCodeReady || loading}
                    className={`w-full h-13 rounded-full text-lg font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      isCodeReady && !loading
                        ? "bg-[#FFC928] hover:bg-[#FFD34E] text-[#333344] shadow-[0_3px_0_#D9A400] active:translate-y-0.5 active:shadow-none"
                        : "bg-slate-100 text-[#333344]/50 cursor-not-allowed"
                    }`}
                  >
                    {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                    <span>{loading ? "Memeriksa..." : "Lanjut"}</span>
                    {!loading && <ArrowRight className="w-5 h-5" />}
                  </button>
                </form>

                <div className="mt-6 text-center">
                  <Link
                    href="/"
                    onClick={() => playSound("back")}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A51BB4] hover:underline"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Kembali ke Halaman Utama</span>
                  </Link>
                </div>
              </div>
            ) : (
              /* Step 2: Enter Student Name */
              <div>
                <div className="text-center mb-6">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#D5F4EA] px-4 py-1.5 text-sm font-bold text-[#0E7A5C] mb-3">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {classroom?.name} • {classroom?.teacherName}
                    </span>
                  </div>
                  <h1 className="text-3xl sm:text-[32px] font-bold text-[#333344]">
                    Siapa namamu?
                  </h1>
                  <p className="mt-1.5 text-base text-[#777788]">
                    Tulis nama panggilanmu untuk mulai bermain
                  </p>
                </div>

                <form onSubmit={handleJoinClassroom} className="space-y-4">
                  <div>
                    <label
                      htmlFor="student-name"
                      className="block text-sm font-bold text-[#333344] mb-2"
                    >
                      Nama Siswa
                    </label>
                    <input
                      id="student-name"
                      type="text"
                      autoFocus
                      maxLength={60}
                      value={name}
                      onChange={(e) => {
                        setError(null);
                        setNameExistsPrompt(null);
                        setName(e.target.value);
                      }}
                      placeholder="Contoh: Salsa"
                      className="w-full h-14 rounded-2xl border-2 border-slate-200 bg-white px-4 text-center text-xl font-semibold text-[#333344] placeholder:text-[#777788]/50 focus:border-[#A51BB4] focus:outline-none"
                    />
                  </div>

                  {nameExistsPrompt && (
                    <div
                      role="status"
                      className="rounded-2xl border border-[#FFC928] bg-[#FFF3CC]/70 p-4 text-sm text-[#333344] space-y-3"
                    >
                      <p className="font-medium leading-relaxed">
                        {nameExistsPrompt}
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => submitJoin(true)}
                          className="flex-1 rounded-full bg-[#FFC928] hover:bg-[#FFD34E] px-4 py-2 text-xs sm:text-sm font-bold text-[#333344] shadow-[0_2px_0_#D9A400] transition-all cursor-pointer"
                        >
                          Ya, Lanjutkan Progresku
                        </button>
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => {
                            setNameExistsPrompt(null);
                            setName("");
                          }}
                          className="flex-1 rounded-full border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-xs sm:text-sm font-semibold text-[#333344] transition-colors cursor-pointer"
                        >
                          Ganti Nama Lain
                        </button>
                      </div>
                    </div>
                  )}

                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl border border-[#F45B5B]/40 bg-[#FDE0E0]/70 px-4 py-3 text-sm sm:text-base text-[#C93636] flex items-start gap-2.5"
                    >
                      <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={!isNameReady || loading}
                    className={`w-full h-13 rounded-full text-lg font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      isNameReady && !loading
                        ? "bg-[#FFC928] hover:bg-[#FFD34E] text-[#333344] shadow-[0_3px_0_#D9A400] active:translate-y-0.5 active:shadow-none"
                        : "bg-slate-100 text-[#333344]/50 cursor-not-allowed"
                    }`}
                  >
                    {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                    <span>{loading ? "Masuk..." : "Masuk Kelas"}</span>
                    {!loading && <ArrowRight className="w-5 h-5" />}
                  </button>
                </form>

                <div className="mt-6 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      playSound("back");
                      setStep(1);
                      setError(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A51BB4] hover:underline cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Ganti kode kelas</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
