"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, X } from "lucide-react";
import {
  classroomSchema,
  type ClassroomFormValues,
} from "@/lib/validations/classroom";

interface CreateClassroomModalProps {
  mode?: "create" | "edit";
  classroomId?: string;
  initialValues?: ClassroomFormValues;
  triggerLabel?: string;
  triggerClassName?: string;
  onSuccess?: () => void;
}

export function CreateClassroomModal({
  mode = "create",
  classroomId,
  initialValues,
  triggerLabel = "Buat Kelas Baru",
  triggerClassName,
  onSuccess,
}: CreateClassroomModalProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const form = useForm<ClassroomFormValues>({
    resolver: zodResolver(classroomSchema),
    defaultValues: initialValues || {
      name: "",
      description: "",
    },
  });

  const isEdit = mode === "edit";

  const onSubmit = async (values: ClassroomFormValues) => {
    setApiError(null);
    const url = isEdit
      ? `/api/teacher/classrooms/${classroomId}`
      : "/api/teacher/classrooms";
    const method = isEdit ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    const data = await res.json();
    if (!res.ok) {
      setApiError(data.error || "Gagal menyimpan kelas.");
      return;
    }

    setOpen(false);
    if (!isEdit) {
      form.reset();
    }
    router.refresh();
    onSuccess?.();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setApiError(null);
          if (initialValues) {
            form.reset(initialValues);
          }
          setOpen(true);
        }}
        className={
          triggerClassName ||
          "inline-flex items-center gap-2 rounded-xl bg-[#A51BB4] hover:bg-[#8E159B] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors cursor-pointer"
        }
      >
        {!isEdit && <Plus className="w-4 h-4" />}
        <span>{triggerLabel}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="classroom-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 text-[#333344] shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2
                id="classroom-modal-title"
                className="font-sans text-lg font-bold text-[#333344]"
              >
                {isEdit ? "Edit Informasi Kelas" : "Buat Kelas Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup modal"
                className="p-1.5 rounded-lg text-[#777788] hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {apiError && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-[#F45B5B]/30 bg-[#FDE0E0]/60 px-3.5 py-2.5 text-xs sm:text-sm text-[#B82828]"
              >
                {apiError}
              </div>
            )}

            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4"
              noValidate
            >
              <div>
                <label
                  htmlFor="classroom-name"
                  className="block text-sm font-medium text-[#333344] mb-1.5"
                >
                  Nama Kelas
                </label>
                <input
                  id="classroom-name"
                  type="text"
                  placeholder="Contoh: Kelas C"
                  className="w-full h-11 rounded-xl border border-slate-200 px-3.5 text-sm text-[#333344] placeholder:text-[#777788]/60 focus:border-[#A51BB4] focus:outline-none focus:ring-2 focus:ring-[#A51BB4]/20"
                  {...form.register("name")}
                />
                {form.formState.errors.name && (
                  <p className="mt-1 text-xs text-[#F45B5B]">
                    {form.formState.errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="classroom-description"
                  className="block text-sm font-medium text-[#333344] mb-1.5"
                >
                  Deskripsi Singkat (Opsional)
                </label>
                <textarea
                  id="classroom-description"
                  rows={3}
                  placeholder="Contoh: Latihan soal cerita penalaran matematika"
                  className="w-full rounded-xl border border-slate-200 p-3.5 text-sm text-[#333344] placeholder:text-[#777788]/60 focus:border-[#A51BB4] focus:outline-none focus:ring-2 focus:ring-[#A51BB4]/20"
                  {...form.register("description")}
                />
                {form.formState.errors.description && (
                  <p className="mt-1 text-xs text-[#F45B5B]">
                    {form.formState.errors.description.message}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  disabled={form.formState.isSubmitting}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-[#333344] hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={form.formState.isSubmitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#A51BB4] hover:bg-[#8E159B] disabled:opacity-60 px-4 py-2 text-sm font-semibold text-white cursor-pointer"
                >
                  {form.formState.isSubmitting && (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  )}
                  <span>
                    {isEdit ? "Simpan Perubahan" : "Simpan & Buat Kode"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
