import { StarSticker } from "@/components/common/kawaii-stickers";

interface TeacherPageSkeletonProps {
  variant?: "dashboard" | "classrooms" | "detail" | "students";
}

function Pulse({ className }: { className: string }) {
  return (
    <div className={`animate-pulse rounded-xl bg-slate-200/80 ${className}`} />
  );
}

export function TeacherPageSkeleton({
  variant = "dashboard",
}: TeacherPageSkeletonProps) {
  return (
    <div className="min-h-screen flex bg-[#F7F5FC] text-[#333344] font-inter">
      {/* Sidebar Skeleton */}
      <aside className="hidden md:block w-64 shrink-0 bg-white border-r border-slate-200/80">
        <div className="h-16 px-4 flex items-center gap-2 border-b border-slate-100">
          <StarSticker className="w-7 h-7 opacity-70" />
          <span className="font-sans font-bold text-xl tracking-wide text-[#A51BB4]/60">
            MONSAKUN
          </span>
        </div>
        <div className="p-3 space-y-2">
          <Pulse className="h-10 w-full" />
          <Pulse className="h-10 w-full" />
          <Pulse className="h-10 w-full" />
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Skeleton */}
        <header className="h-16 bg-white border-b border-slate-200/80 px-4 sm:px-8 flex items-center justify-between">
          <Pulse className="h-4 w-36" />
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end gap-1.5">
              <Pulse className="h-3.5 w-24" />
              <Pulse className="h-3 w-20" />
            </div>
            <Pulse className="w-9 h-9 rounded-full" />
          </div>
        </header>

        {/* Body Skeleton */}
        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
          {variant === "dashboard" && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-2">
                  <Pulse className="h-8 w-48" />
                  <Pulse className="h-4 w-72" />
                </div>
                <div className="flex gap-3">
                  <Pulse className="h-10 w-36" />
                  <Pulse className="h-10 w-32" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-slate-200/80 bg-white p-5 flex items-center gap-4"
                  >
                    <Pulse className="w-11 h-11 shrink-0" />
                    <div className="space-y-2 flex-1">
                      <Pulse className="h-3 w-20" />
                      <Pulse className="h-6 w-12" />
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <div className="flex justify-between">
                  <Pulse className="h-5 w-28" />
                  <Pulse className="h-4 w-28" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[1, 2].map((i) => (
                    <div
                      key={i}
                      className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-4"
                    >
                      <div className="flex justify-between">
                        <div className="space-y-2 flex-1">
                          <Pulse className="h-5 w-32" />
                          <Pulse className="h-3.5 w-56" />
                        </div>
                        <Pulse className="h-6 w-20" />
                      </div>
                      <div className="flex justify-between pt-2">
                        <Pulse className="h-4 w-36" />
                        <Pulse className="h-4 w-14" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {variant === "classrooms" && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-2">
                  <Pulse className="h-8 w-52" />
                  <Pulse className="h-4 w-80" />
                </div>
                <Pulse className="h-10 w-36" />
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-4">
                <Pulse className="h-4 w-full" />
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between py-3 border-t border-slate-100 gap-4"
                  >
                    <div className="space-y-1.5 flex-1">
                      <Pulse className="h-4 w-32" />
                      <Pulse className="h-3 w-52" />
                    </div>
                    <Pulse className="h-6 w-20" />
                    <Pulse className="h-4 w-10" />
                    <Pulse className="h-8 w-28" />
                  </div>
                ))}
              </div>
            </>
          )}

          {(variant === "detail" || variant === "students") && (
            <>
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="space-y-2">
                  <Pulse className="h-7 w-40" />
                  <Pulse className="h-4 w-64" />
                </div>
                <Pulse className="h-14 w-72" />
              </div>

              <div className="flex gap-6 border-b border-slate-200/80 pb-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Pulse key={i} className="h-4 w-20" />
                ))}
              </div>

              {variant === "detail" ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-2"
                      >
                        <Pulse className="h-3.5 w-32" />
                        <Pulse className="h-7 w-14" />
                      </div>
                    ))}
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-6 space-y-4">
                    <Pulse className="h-5 w-44" />
                    <Pulse className="h-12 w-full" />
                    <Pulse className="h-12 w-full" />
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <Pulse className="h-10 w-72" />
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-4">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between py-2.5 border-b border-slate-100 last:border-0 gap-4"
                      >
                        <Pulse className="h-4 w-32" />
                        <Pulse className="h-4 w-24" />
                        <Pulse className="h-4 w-12" />
                        <Pulse className="h-8 w-24" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
