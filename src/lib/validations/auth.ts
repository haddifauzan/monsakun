import { z } from "zod";

/**
 * Teacher Email/Password Login Schema
 */
export const teacherLoginSchema = z.object({
  email: z
    .string()
    .min(1, "Email wajib diisi.")
    .email("Format email tidak valid."),
  password: z
    .string()
    .min(6, "Password minimal 6 karakter."),
});

export type TeacherLoginFormValues = z.infer<typeof teacherLoginSchema>;

/**
 * Teacher Registration Schema
 */
export const teacherRegisterSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Nama lengkap minimal 2 karakter.")
      .max(120, "Nama lengkap maksimal 120 karakter."),
    email: z
      .string()
      .trim()
      .min(1, "Email wajib diisi.")
      .email("Format email tidak valid."),
    password: z
      .string()
      .min(6, "Kata sandi minimal 6 karakter."),
    confirmPassword: z
      .string()
      .min(1, "Konfirmasi kata sandi wajib diisi."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi kata sandi tidak cocok.",
    path: ["confirmPassword"],
  });

export type TeacherRegisterFormValues = z.infer<typeof teacherRegisterSchema>;

/**
 * Student Join Classroom Schema
 */
export const studentJoinSchema = z.object({
  code: z
    .string()
    .trim()
    .min(6, "Kode kelas terdiri dari 6 karakter.")
    .max(8, "Kode kelas maksimal 8 karakter.")
    .regex(/^[A-Za-z0-9]+$/, "Kode kelas hanya boleh berisi huruf dan angka.")
    .transform((val) => val.toUpperCase()),
  name: z
    .string()
    .trim()
    .min(2, "Nama siswa minimal 2 karakter.")
    .max(60, "Nama siswa maksimal 60 karakter."),
});

export type StudentJoinFormValues = z.infer<typeof studentJoinSchema>;
