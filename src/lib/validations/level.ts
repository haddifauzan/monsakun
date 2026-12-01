import { z } from "zod";

export const MIN_QUESTIONS_PER_LEVEL = 3;
export const MAX_QUESTIONS_PER_LEVEL = 10;
export const REQUIRED_SLOTS = 3;

export const LEVEL_FORMULA_EXAMPLES: Record<number, string> = {
  1: "15 + 12 = ? atau 24 − 16 = ?",
  2: "15 + ? = 27",
  3: "25 − ? = 16",
  4: "27 − 15 = ? (Cerita: Penambahan / Penggabungan)",
  5: "16 + 9 = ? (Cerita: Pengurangan / Perbandingan)",
};

export const LEVEL_DIFFICULTY_LABELS: Record<number, string> = {
  1: "Dasar",
  2: "Menengah",
  3: "Menengah",
  4: "Lanjutan",
  5: "Tantangan",
};

/**
 * Level Addition Schema (Sequential Level 1-5 from level_templates)
 */
export const levelSchema = z.object({
  level_number: z.coerce
    .number()
    .int()
    .min(1, "Level minimal 1.")
    .max(5, "Level maksimal 5."),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
});

export const createLevelSchema = z.object({
  level_number: z.coerce
    .number()
    .int()
    .min(1, "Level minimal 1.")
    .max(5, "Level maksimal 5."),
});

export const updateLevelSchema = z
  .object({
    status: z.enum(["draft", "published", "archived"]).optional(),
    title: z
      .string()
      .trim()
      .min(1, "Judul level tidak boleh kosong.")
      .max(120, "Judul level maksimal 120 karakter.")
      .optional(),
    description: z
      .string()
      .trim()
      .max(500, "Deskripsi level maksimal 500 karakter.")
      .optional(),
  })
  .refine(
    (data) =>
      data.status !== undefined ||
      data.title !== undefined ||
      data.description !== undefined,
    { message: "Tidak ada perubahan yang dikirim." }
  );

export type LevelFormValues = z.infer<typeof levelSchema>;
export type CreateLevelInput = z.infer<typeof createLevelSchema>;
export type UpdateLevelInput = z.infer<typeof updateLevelSchema>;
