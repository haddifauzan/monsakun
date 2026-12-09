"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home } from "lucide-react";
import { StarSticker } from "@/components/common/kawaii-stickers";
import { MathBgTexture } from "@/components/common/math-bg-texture";
import { StudentProfileModal } from "@/components/student/student-profile-modal";
import { StudentSoundControl } from "@/components/student/student-sound-control";
import { playSound } from "@/lib/student-sound";

interface StudentShellLayoutProps {
  studentName: string;
  classroomName: string;
  joinedDate: string;
  totalScore: number;
  completedQuestions: number;
  children: React.ReactNode;
}

export function StudentShellLayout({
  studentName,
  classroomName,
  joinedDate,
  totalScore,
  completedQuestions,
  children,
}: StudentShellLayoutProps) {
  const pathname = usePathname();
  const showHomeButton = pathname !== "/student/dashboard";

  return (
    <div className="min-h-screen student-shell-bg relative overflow-x-clip font-sans text-brand-text">
      {/* Geometric math background texture */}
      <MathBgTexture opacityClassName="opacity-[0.08]" />

      {/* Sticky Header (64px mobile / 72px desktop) */}
      <header className="sticky top-0 z-30 h-16 sm:h-[72px] bg-[#9B17AC]/85 backdrop-blur-md border-b border-white/20">
        <div className="max-w-[1120px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          <Link
            href="/student/dashboard"
            onClick={() => playSound("back")}
            aria-label="MONSAKUN Beranda"
            className="inline-flex items-center gap-2 focus-visible:rounded-xl text-left group"
          >
            <StarSticker className="w-8 h-8 sm:w-9 sm:h-9 transition-transform duration-150 group-hover:scale-105 shrink-0" />
            <span className="font-bold tracking-tight text-2xl sm:text-[26px] leading-none text-white">
              MONSAKUN
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <StudentSoundControl />

            {showHomeButton && (
              <Link
                href="/student/dashboard"
                onClick={() => playSound("back")}
                aria-label="Kembali ke Beranda Siswa"
                className="w-12 h-12 rounded-full bg-white text-brand-primary-ink flex items-center justify-center shadow-[0_4px_0_rgba(51,51,68,0.20)] student-btn"
              >
                <Home className="w-5 h-5" />
              </Link>
            )}

            <StudentProfileModal
              name={studentName}
              classroomName={classroomName}
              joinedDate={joinedDate}
              totalScore={totalScore}
              completedQuestions={completedQuestions}
            />
          </div>
        </div>
      </header>

      {/* Main Content Container (max 1120px) */}
      <main className="relative z-10 max-w-[1120px] mx-auto px-4 sm:px-6 py-5 sm:py-7">
        {children}
      </main>
    </div>
  );
}
