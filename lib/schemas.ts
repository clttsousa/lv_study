import { z } from 'zod';

export const QuestionsQuerySchema = z.object({
  topic: z.string().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
  shuffle: z.coerce.boolean().optional(),
  mode: z.enum(['practice', 'exam', 'reviewWrong']).optional()
});

export const SubmitAttemptSchema = z.object({
  mode: z.enum(['practice', 'exam', 'reviewWrong']).default('practice'),
  topic: z.string().min(1).optional(),
  durationMs: z.coerce.number().int().min(0).max(1000 * 60 * 60).optional(),
  answers: z.array(
    z.object({
      questionId: z.string().min(1),
      // -1 means skipped
      chosenIndex: z.number().int().min(-1).max(20)
    })
  )
});

export type SubmitAttemptInput = z.infer<typeof SubmitAttemptSchema>;
