import { z } from 'zod';

export const subjectSchema = z.object({
  name: z.string().min(2).max(120),
  code: z.string().min(2).max(20),
  termId: z.string().min(1),
  facultyId: z.string().min(1),
  department: z.string().min(2).max(120),
});