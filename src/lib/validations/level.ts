import { z } from "zod";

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

export type LevelFormValues = z.infer<typeof levelSchema>;
