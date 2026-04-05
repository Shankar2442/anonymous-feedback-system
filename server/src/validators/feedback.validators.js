import { z } from 'zod';

export const feedbackCreateSchema = z.object({
  subjectId: z.string().min(1),
  termId: z.string().min(1),
  rating: z.number().min(1).max(5),
  goodPoints: z.string().min(2).max(2000),
  badPoints: z.string().max(2000).optional().default(''),
  suggestions: z.string().max(2000).optional().default(''),
  complaintFlag: z.boolean().optional().default(false),
});