import { z } from "zod";

/**
 * Student gameplay answer submission schema (always 3 cards)
 */
export const submitAnswerSchema = z.object({
  level_question_id: z
    .string()
    .uuid("ID level_question tidak valid."),
  submitted_card_ids: z
    .array(z.string().uuid("ID kartu tidak valid."))
    .length(3, "Wajib meletakkan tepat 3 kartu pada slot jawaban."),
});

export type SubmitAnswerPayload = z.infer<typeof submitAnswerSchema>;
