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
