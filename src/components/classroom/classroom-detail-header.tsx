"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Archive, Check, Copy, Loader2, RotateCcw, Trash2 } from "lucide-react";
import { CreateClassroomModal } from "@/components/classroom/create-classroom-modal";
import { ProjectorCodeModal } from "@/components/classroom/projector-code-modal";

interface ClassroomDetailHeaderProps {
  classroom: {
    id: string;
    name: string;
    description: string;
    code: string;
    status: "active" | "archived";
  };
}

export function ClassroomDetailHeader({ classroom }: ClassroomDetailHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/teacher/classrooms/${classroom.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setDeleteConfirmOpen(false);
        router.push("/teacher/classrooms");
        router.refresh();
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(classroom.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleToggleArchive = async () => {
    setToggling(true);
    try {
      const nextStatus = classroom.status === "active" ? "archived" : "active";
      await fetch(`/api/teacher/classrooms/${classroom.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      router.refresh();
    } finally {
      setToggling(false);
    }
  };

  const base = `/teacher/classrooms/${classroom.id}`;
  const tabs = [
    { label: "Ringkasan", href: base, active: pathname === base },
    {
      label: "Siswa",
      href: `${base}/students`,
      active: pathname.startsWith(`${base}/students`),
    },
    {
      label: "Level & Soal",
      href: `${base}/levels`,
      active: pathname.startsWith(`${base}/levels`),
    },
    {
      label: "Progres",
      href: `${base}/progress`,
      active: pathname.startsWith(`${base}/progress`),
    },
    {
      label: "Papan Skor",
      href: `${base}/leaderboard`,
      active: pathname.startsWith(`${base}/leaderboard`),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-sans text-2xl font-bold text-[#333344]">
              {classroom.name}
            </h1>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                classroom.status === "active"
                  ? "bg-[#D5F4EA] text-[#0E7A5C]"
                  : "bg-slate-100 text-[#777788]"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  classroom.status === "active"
                    ? "bg-[#19B98C]"
                    : "bg-[#777788]"
                }`}
              />
              {classroom.status === "active" ? "Aktif" : "Diarsipkan"}
            </span>

            <CreateClassroomModal
              mode="edit"
              classroomId={classroom.id}
              initialValues={{
                name: classroom.name,
                description: classroom.description,
              }}
              triggerLabel="Edit"
              triggerClassName="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-[#777788] hover:text-[#333344] hover:bg-slate-50 cursor-pointer"
            />

            <button
              type="button"
              disabled={toggling}
              onClick={handleToggleArchive}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-[#777788] hover:text-[#333344] hover:bg-slate-50 cursor-pointer"
            >
              {classroom.status === "active" ? (
                <>
                  <Archive className="w-3 h-3" />
                  <span>Arsipkan</span>
                </>
              ) : (
                <>
                  <RotateCcw className="w-3 h-3" />
                  <span>Aktifkan</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setDeleteConfirmOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#F45B5B]/40 px-2.5 py-1 text-xs font-medium text-[#C93636] hover:bg-[#FDE0E0]/60 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Hapus</span>
            </button>
          </div>

          <p className="text-sm text-[#777788]">
            {classroom.description || "Belum ada deskripsi untuk kelas ini."}
          </p>
        </div>

        {/* Classroom Code Box */}
        <div className="rounded-xl border border-slate-200/80 bg-[#F7F5FC] px-4 py-3 flex flex-wrap items-center gap-3 shrink-0">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777788]">
              KODE KELAS
            </p>
            <p className="font-mono text-xl font-bold tracking-widest text-[#333344]">
              {classroom.code}
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-[#333344] cursor-pointer"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-[#19B98C]" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-[#777788]" />
            )}
            <span>{copied ? "Disalin" : "Salin"}</span>
          </button>

          <ProjectorCodeModal
            classroomName={classroom.name}
            code={classroom.code}
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200/80 flex items-center gap-6 overflow-x-auto">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={`pb-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
              tab.active
                ? "border-[#A51BB4] text-[#A51BB4] font-semibold"
                : "border-transparent text-[#777788] hover:text-[#333344]"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {/* Delete Classroom Confirmation Modal */}
      {deleteConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-classroom-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 text-[#333344] shadow-2xl">
            <h2
              id="delete-classroom-title"
              className="font-sans text-lg font-bold text-[#333344]"
            >
              Hapus {classroom.name}?
            </h2>
            <p className="mt-2 text-sm text-[#777788] leading-relaxed">
              Kelas ini beserta seluruh data siswa, level, dan riwayat
              pengerjaan di dalamnya akan dihapus permanen. Tindakan ini tidak
              dapat dibatalkan.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteConfirmOpen(false)}
                disabled={deleting}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-[#333344] hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#F45B5B] hover:bg-[#E04848] disabled:opacity-60 px-4 py-2 text-sm font-semibold text-white cursor-pointer"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{deleting ? "Menghapus..." : "Ya, Hapus Kelas"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
