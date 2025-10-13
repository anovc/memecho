//src\lib\zod-schemas\flashcard.ts
import * as z from "zod";

export const createFlashcardSchema = z.object({
    front: z.string().min(1),
    back: z.string().min(1),
})

export type createFlashcardSchemaInput = z.infer<typeof createFlashcardSchema>