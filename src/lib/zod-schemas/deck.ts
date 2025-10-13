//src\lib\zod-schemas\deck.ts
import * as z from "zod";

export const createDeckSchema = z.object({
  title: z
    .string()
    .min(3, { message: "Title must be at least 3 characters" })
    .max(100, { message: "Title must be 100 characters max" }),
  description: z
    .string()
    .max(500, { message: "Description can’t exceed 500 characters" })
    .optional()
    .nullable()
    .or(z.literal("")),
  topicId: z.string().optional(),
  isPublic: z.boolean().optional()
});

export type createDeckInput = z.infer<typeof createDeckSchema>;
