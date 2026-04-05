import { z } from 'zod';

export const termSchema = z
  .object({
    name: z.string().min(2).max(120),
    startDate: z.string().min(8),
    endDate: z.string().min(8),
    isActive: z.boolean().optional().default(false),
  })
  .refine((value) => value.endDate > value.startDate, {
    message: 'End date must be after start date',
    path: ['endDate'],
  });