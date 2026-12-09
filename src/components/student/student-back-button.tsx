"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { playSound } from "@/lib/student-sound";

interface StudentBackButtonProps {
  href: string;
  label?: string;
}

export function StudentBackButton({
  href,
  label = "Kembali",
}: StudentBackButtonProps) {
  return (
    <div className="mb-4">
      <Link
        href={href}
        onClick={() => playSound("back")}
        className="inline-flex items-center gap-2 h-12 px-5 rounded-full bg-white text-brand-text font-semibold text-lg shadow-[0_4px_0_rgba(51,51,68,0.20)] student-btn"
      >
        <ArrowLeft className="w-5 h-5 text-brand-primary-ink" />
        <span>{label}</span>
      </Link>
    </div>
  );
}
