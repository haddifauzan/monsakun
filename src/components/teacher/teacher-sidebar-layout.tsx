"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  LayoutGrid,
  LogOut,
  Menu,
  PanelLeft,
  School,
  User,
  X,
} from "lucide-react";
import { StarSticker } from "@/components/common/kawaii-stickers";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface TeacherSidebarLayoutProps {
  teacherName: string;
  breadcrumbs: BreadcrumbItem[];
  children: ReactNode;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "GR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

const NAV_ITEMS = [
  {
    label: "Dashboard",
    href: "/teacher/dashboard",
    icon: LayoutGrid,
    match: (p: string) => p === "/teacher/dashboard",
  },
  {
    label: "Kelas",
    href: "/teacher/classrooms",
    icon: School,
    match: (p: string) => p.startsWith("/teacher/classrooms"),
  },
  {
    label: "Bank Soal (Referensi)",
    href: "/teacher/questions",
    icon: BookOpen,
    match: (p: string) => p.startsWith("/teacher/questions"),
  },
];

export function TeacherSidebarLayout({
  teacherName,
  breadcrumbs,
  children,
}: TeacherSidebarLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const sidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/80">
      {/* Brand Row */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100 shrink-0">
        <Link
          href="/teacher/dashboard"
          className="inline-flex items-center gap-2 min-w-0"
        >
          <StarSticker className="w-7 h-7 shrink-0" />
          {(!collapsed || isMobile) && (
            <span className="font-sans font-bold text-xl tracking-wide text-[#A51BB4] truncate">
              MONSAKUN
            </span>
          )}
        </Link>

        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup menu"
            className="p-1.5 rounded-lg text-[#777788] hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label="Perkecil atau perlebar sidebar"
            className="p-1.5 rounded-lg text-[#777788] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <PanelLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Main Nav */}
      <nav className="flex-1 p-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.match(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => isMobile && setMobileOpen(false)}
              title={collapsed && !isMobile ? item.label : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-[#F3D9F6]/60 text-[#A51BB4] font-semibold"
                  : "text-[#333344] hover:bg-slate-100/80"
              } ${collapsed && !isMobile ? "justify-center px-2" : ""}`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {(!collapsed || isMobile) && (
                <span className="truncate">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F5FC] text-[#333344] font-inter">
      {/* Desktop / Tablet Sidebar (open by default on md+) */}
      <aside
        className={`hidden md:block shrink-0 transition-all duration-200 ${
          collapsed ? "w-[72px]" : "w-64"
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 h-full">
            {sidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200/80 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu"
              className="md:hidden p-2 rounded-lg text-[#333344] hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm truncate">
              {breadcrumbs.map((crumb, idx) => (
                <span key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-1.5">
                  {idx > 0 && (
                    <ChevronRight className="w-3.5 h-3.5 text-[#777788]" />
                  )}
                  {crumb.href ? (
                    <Link
                      href={crumb.href}
                      className="text-[#777788] hover:text-[#333344] transition-colors"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="font-medium text-[#333344]">
                      {crumb.label}
                    </span>
                  )}
                </span>
              ))}
            </nav>
          </div>

          {/* Teacher Profile Dropdown */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setProfileMenuOpen((prev) => !prev)}
              aria-expanded={profileMenuOpen}
              aria-haspopup="menu"
              className="flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-[#333344] leading-tight">
                  {teacherName}
                </p>
                <p className="text-xs text-[#777788]">Guru Matematika</p>
              </div>
              <div className="w-9 h-9 rounded-full bg-[#E9DEFA] text-[#6827C7] font-bold text-xs flex items-center justify-center">
                {getInitials(teacherName)}
              </div>
              <ChevronDown className="w-4 h-4 text-[#777788]" />
            </button>

            {profileMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setProfileMenuOpen(false)}
                />
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-lg z-50"
                >
                  <div className="px-3 py-2.5 border-b border-slate-100 flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#E9DEFA] text-[#6827C7] flex items-center justify-center shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#333344] truncate">
                        {teacherName}
                      </p>
                      <p className="text-xs text-[#777788]">Guru Matematika</p>
                    </div>
                  </div>

                  <div className="pt-1.5 space-y-1">
                    <Link
                      href="/join"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#6827C7] hover:bg-[#E9DEFA]/50 transition-colors"
                    >
                      <ArrowLeftRight className="w-4 h-4" />
                      <span>Lihat Mode Siswa</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        setLogoutConfirmOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#C93636] hover:bg-[#FDE0E0]/60 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Keluar</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Logout Confirmation Modal */}
      {logoutConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="teacher-logout-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-[#333344] shadow-2xl">
            <h2
              id="teacher-logout-title"
              className="font-sans text-lg font-bold text-[#333344]"
            >
              Keluar dari Akun Guru?
            </h2>
            <p className="mt-2 text-sm text-[#777788] leading-relaxed">
              Sesi Anda akan diakhiri dan Anda perlu masuk kembali untuk
              mengelola kelas.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setLogoutConfirmOpen(false)}
                disabled={loggingOut}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-[#333344] hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-2 rounded-xl bg-[#F45B5B] hover:bg-[#E04848] disabled:opacity-60 px-4 py-2 text-sm font-semibold text-white cursor-pointer"
              >
                <span>{loggingOut ? "Keluar..." : "Ya, Keluar"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
