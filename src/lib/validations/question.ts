import { z } from "zod";

export const questionCardSchema = z.object({
  id: z.string().uuid().optional(),
  code: z
    .string()
    .regex(/^[A-Z]{1,2}$/, "Kode kartu harus berupa 1-2 huruf kapital (contoh: A, B, C)."),
  content: z
    .string()
    .trim()
    .min(3, "Isi kalimat kartu minimal 3 karakter.")
    .max(200, "Isi kalimat kartu maksimal 200 karakter."),
  position: z.number().int().min(1).max(7),
});

export const questionAnswerSequenceSchema = z.object({
  card_codes: z
    .array(z.string().regex(/^[A-Z]{1,2}$/))
    .length(3, "Urutan jawaban wajib terdiri dari tepat 3 kartu."),
});

/**
 * Custom Question Schema created by Teacher inside a Level
 */
export const questionSchema = z.object({
  level_number: z.coerce
    .number()
    .int()
    .min(1, "Level soal harus antara 1 sampai 5.")
    .max(5, "Level soal harus antara 1 sampai 5."),
  operation_expression: z
    .string()
    .trim()
    .min(3, "Operasi hitung matematika harus diisi (contoh: 15 + 12 = ?)."),
  instruction: z
    .string()
    .trim()
    .min(5, "Instruksi pengerjaan minimal 5 karakter."),
  required_slots: z.literal(3).default(3),
  hint: z
    .string()
    .trim()
    .min(5, "Petunjuk (hint) wajib diisi minimal 5 karakter.")
    .max(300, "Petunjuk maksimal 300 karakter."),
  cards: z
    .array(questionCardSchema)
    .min(5, "Soal harus memiliki minimal 5 opsi kartu.")
    .max(7, "Soal maksimal memiliki 7 opsi kartu."),
  accepted_sequences: z
    .array(questionAnswerSequenceSchema)
    .min(1, "Minimal harus ada 1 kunci urutan jawaban yang benar."),
});

export type QuestionFormValues = z.infer<typeof questionSchema>;

const pgUuidSchema = (message: string) =>
  z
    .string()
    .regex(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
      message
    );

/**
 * Attach Question(s) to a Level (F05)
 */
export const attachQuestionSchema = z.object({
  question_id: pgUuidSchema("ID soal tidak valid."),
});

export type AttachQuestionInput = z.infer<typeof attachQuestionSchema>;
