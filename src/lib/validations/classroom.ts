import { z } from "zod";

/**
 * Classroom Creation and Update Schema
 */
export const classroomSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Nama kelas minimal 3 karakter.")
    .max(80, "Nama kelas maksimal 80 karakter."),
  description: z
    .string()
    .trim()
    .max(300, "Deskripsi maksimal 300 karakter.")
    .optional()
    .default(""),
});

export type ClassroomFormValues = z.infer<typeof classroomSchema>;
